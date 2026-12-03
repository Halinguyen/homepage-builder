import { Inject, Injectable } from '@nestjs/common';
import { ErrorCodes, deploymentStatusSchema, type DeploymentCommandResponse, type DeploymentDto, type Page, type PaginationQuery } from '@wp/contracts';
import type { Db, Deployment } from '@wp/db';
import { AppError, notFound } from '../../common/errors.js';
import { decodeCursor, toPage } from '../../common/pagination.js';
import { DB } from '../../infrastructure/database/database.module.js';
import { AuditService } from '../audit/audit.service.js';
import { JobsService } from '../jobs/jobs.service.js';
import { ProjectsRepository } from '../projects/projects.repository.js';
import { ProjectsService } from '../projects/projects.service.js';

const ACTIVE = ['QUEUED', 'BUILDING', 'DEPLOYING'];

export const toDeploymentDto = (d: Deployment): DeploymentDto => ({
  id: d.id,
  projectId: d.projectId,
  manifestVersion: d.manifestVersion,
  sourceCommitSha: d.sourceCommitSha,
  status: deploymentStatusSchema.parse(d.status),
  artifactRef: d.artifactRef,
  deploymentUrl: d.deploymentUrl,
  createdAt: d.createdAt.toISOString(),
  finishedAt: d.finishedAt?.toISOString() ?? null,
});

@Injectable()
export class DeploymentsService {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly projects: ProjectsService,
    private readonly projectsRepo: ProjectsRepository,
    private readonly jobs: JobsService,
    private readonly audit: AuditService,
  ) {}

  /** Release mới: build từ manifest version đã lưu + commit SHA đã pin (KIEN_TRUC 12.1). */
  async create(projectId: string, manifestVersion: number, actorId: string): Promise<DeploymentCommandResponse> {
    const project = await this.projects.mustFind(projectId);
    if (!project.sourceCommitSha) throw new AppError(ErrorCodes.Conflict, 409, 'Project chưa clone nên chưa deploy được');
    const manifest = await this.db.projectManifest.findUnique({ where: { projectId_version: { projectId, version: manifestVersion } }, select: { id: true } });
    if (!manifest) throw notFound('Manifest version');
    const template = await this.db.template.findUnique({ where: { id: project.templateId }, select: { adapterVersion: true } });

    return this.enqueue(projectId, actorId, { manifestVersion, sourceCommitSha: project.sourceCommitSha, adapterVersion: template?.adapterVersion ?? null, artifactRef: null });
  }

  /**
   * Rollback không sửa manifest cũ (KIEN_TRUC 12.3): tạo deployment MỚI trỏ tới release đã biết tốt.
   * Dùng lại `artifactRef` của deployment đích nên worker không rebuild.
   */
  async rollback(projectId: string, targetId: string, actorId: string): Promise<DeploymentCommandResponse> {
    await this.projects.mustFind(projectId);
    const target = await this.db.deployment.findFirst({ where: { id: targetId, projectId } });
    if (!target) throw notFound('Deployment');
    if (target.status !== 'SUCCEEDED' || !target.artifactRef) throw new AppError(ErrorCodes.Conflict, 409, 'Chỉ rollback được về deployment đã thành công và có artifact');

    return this.enqueue(projectId, actorId, {
      manifestVersion: target.manifestVersion,
      sourceCommitSha: target.sourceCommitSha,
      adapterVersion: target.adapterVersion,
      artifactRef: target.artifactRef,
      rollbackOf: target.id,
    });
  }

  async list(projectId: string, q: PaginationQuery): Promise<Page<DeploymentDto>> {
    await this.projects.mustFind(projectId);
    const cursor = decodeCursor(q.cursor);
    const rows = await this.db.deployment.findMany({ where: { projectId, ...(cursor ? { id: { lt: cursor } } : {}) }, orderBy: { id: 'desc' }, take: q.limit + 1 });
    return toPage(rows, q.limit, toDeploymentDto);
  }

  /** Mỗi project chỉ một deployment đang chạy. Khoá dòng project để hai request đồng thời không cùng qua được kiểm tra. */
  private async enqueue(
    projectId: string,
    actorId: string,
    d: { manifestVersion: number; sourceCommitSha: string; adapterVersion: string | null; artifactRef: string | null; rollbackOf?: string },
  ): Promise<DeploymentCommandResponse> {
    const deployment = await this.db.$transaction(async (tx) => {
      await this.projectsRepo.lock(tx, projectId);
      if ((await tx.deployment.count({ where: { projectId, status: { in: ACTIVE } } })) > 0) {
        throw new AppError(ErrorCodes.Conflict, 409, 'Project đang có deployment chạy, hãy chờ xong');
      }
      const created = await tx.deployment.create({
        data: { projectId, manifestVersion: d.manifestVersion, sourceCommitSha: d.sourceCommitSha, adapterVersion: d.adapterVersion, artifactRef: d.artifactRef, status: 'QUEUED' },
      });
      await this.audit.record({ actorId, action: d.rollbackOf ? 'deployment.rollback_requested' : 'deployment.requested', resourceType: 'deployment', resourceId: created.id, projectId, changes: { manifestVersion: d.manifestVersion, rollbackOf: d.rollbackOf ?? null } }, tx);
      return created;
    });

    try {
      const res = await this.jobs.dispatch({
        type: 'deploy',
        projectId,
        requestedBy: actorId,
        payload: (b) => ({ ...b, projectId, manifestVersion: d.manifestVersion, sourceCommitSha: d.sourceCommitSha, deploymentId: deployment.id }),
      });
      return { ...res, deploymentId: deployment.id };
    } catch (err) {
      // Không để deployment "QUEUED" mồ côi chặn các lần deploy sau.
      await this.db.deployment.update({ where: { id: deployment.id }, data: { status: 'FAILED', finishedAt: new Date() } });
      throw err;
    }
  }
}
