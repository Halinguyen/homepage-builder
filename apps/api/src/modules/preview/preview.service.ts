import { Inject, Injectable } from '@nestjs/common';
import { ErrorCodes, previewStatusSchema, type PreviewCommandResponse, type PreviewSessionDto } from '@wp/contracts';
import type { Db, Job, PreviewSession } from '@wp/db';
import { AppError, notFound } from '../../common/errors.js';
import { DB } from '../../infrastructure/database/database.module.js';
import { AuditService } from '../audit/audit.service.js';
import { JobsService, previewSessionIdOf, toActiveJobRef, type ActiveJobRef } from '../jobs/jobs.service.js';
import { ProjectsRepository } from '../projects/projects.repository.js';
import { ProjectsService } from '../projects/projects.service.js';

export const toPreviewDto = (p: PreviewSession): PreviewSessionDto => ({
  id: p.id,
  projectId: p.projectId,
  manifestVersion: p.manifestVersion,
  status: previewStatusSchema.parse(p.status),
  previewUrl: p.previewUrl,
  expiresAt: p.expiresAt?.toISOString() ?? null,
  createdAt: p.createdAt.toISOString(),
});

/** `details.reason` của lỗi 409 khi project đã có preview đang chạy (FE dựa vào đây để báo "Preview đang chạy"). */
export const PREVIEW_IN_PROGRESS = 'PREVIEW_IN_PROGRESS';

export interface PreviewInProgressDetails {
  reason: typeof PREVIEW_IN_PROGRESS;
  activeJob: ActiveJobRef | null;
  previewSessionId: string | null;
  manifestVersion: number | null;
}

/** 409 kèm job + phiên đang chạy, cùng dạng với 409 của clone/deploy (`details.activeJob`). */
export function previewInProgress(active: Pick<Job, 'id' | 'jobType' | 'status' | 'payload'> | null): AppError {
  const payload = active?.payload && typeof active.payload === 'object' && !Array.isArray(active.payload) ? (active.payload as Record<string, unknown>) : {};
  const details: PreviewInProgressDetails = {
    reason: PREVIEW_IN_PROGRESS,
    activeJob: active ? toActiveJobRef(active) : null,
    previewSessionId: active ? previewSessionIdOf(active) : null,
    manifestVersion: typeof payload.manifestVersion === 'number' ? payload.manifestVersion : null,
  };
  const v = details.manifestVersion ? ` (manifest v${details.manifestVersion})` : '';
  return new AppError(ErrorCodes.Conflict, 409, `Preview đang chạy cho project này${v}, hãy chờ xong`, details);
}

@Injectable()
export class PreviewService {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly projects: ProjectsService,
    private readonly projectsRepo: ProjectsRepository,
    private readonly jobs: JobsService,
    private readonly audit: AuditService,
  ) {}

  /**
   * POST /projects/:id/preview: tạo phiên QUEUED + job rồi trả 202 (KIEN_TRUC 10.2). Không build trong request.
   * Mỗi project tối đa MỘT job preview đang hoạt động: bấm trùng trả 409 kèm job/phiên đang chạy, không tạo
   * phiên hay job mới. Kiểm tra + tạo phiên + tạo job nằm trong một transaction có khoá dòng project (như
   * DeploymentsService.enqueue); unique index `jobs_active_preview_key` là chốt chặn cuối.
   */
  async start(projectId: string, manifestVersion: number, actorId: string): Promise<PreviewCommandResponse> {
    const project = await this.projects.mustFind(projectId);
    if (!project.sourceCommitSha) throw new AppError(ErrorCodes.Conflict, 409, 'Project chưa clone nên chưa preview được');

    // Preview luôn gắn với một version manifest cụ thể và commit đã pin, nên kết quả tái lập được.
    const manifest = await this.db.projectManifest.findUnique({ where: { projectId_version: { projectId, version: manifestVersion } }, select: { id: true } });
    if (!manifest) throw notFound('Manifest version');
    const sha = project.sourceCommitSha;

    try {
      return await this.db.$transaction(async (tx) => {
        await this.projectsRepo.lock(tx, projectId);
        const active = await this.jobs.findActive(projectId, 'preview', tx);
        if (active) throw previewInProgress(active);

        const session = await tx.previewSession.create({ data: { projectId, manifestVersion, status: 'QUEUED' } });
        const res = await this.jobs.dispatch({
          type: 'preview',
          projectId,
          requestedBy: actorId,
          payload: (b) => ({ ...b, projectId, manifestVersion, sourceCommitSha: sha, previewSessionId: session.id }),
          tx,
        });
        await this.audit.record({ actorId, action: 'preview.requested', resourceType: 'preview_session', resourceId: session.id, projectId, changes: { manifestVersion, jobId: res.jobId } }, tx);
        return { ...res, previewSessionId: session.id };
      });
    } catch (err) {
      // Index chặn (hai request đua nhau qua được kiểm tra): transaction đã rollback cả phiên; trả cùng dạng 409.
      if (err instanceof AppError && err.code === ErrorCodes.Conflict && !isPreviewInProgress(err)) {
        throw previewInProgress(await this.jobs.findActive(projectId, 'preview'));
      }
      throw err;
    }
  }

  async get(projectId: string, sessionId: string): Promise<PreviewSessionDto> {
    const s = await this.db.previewSession.findFirst({ where: { id: sessionId, projectId } });
    if (!s) throw notFound('Preview session');
    return toPreviewDto(s);
  }

  /**
   * DELETE: dừng phiên. Tài nguyên runtime do job cleanup dọn; ở đây chỉ chuyển trạng thái và xếp job.
   * Job preview của phiên còn chờ (QUEUED/RETRYING) thì huỷ luôn, để không chặn lần preview sau.
   */
  async stop(projectId: string, sessionId: string, actorId: string): Promise<void> {
    const s = await this.db.previewSession.findFirst({ where: { id: sessionId, projectId } });
    if (!s) throw notFound('Preview session');
    if (s.status === 'STOPPED' || s.status === 'EXPIRED') return;
    await this.db.previewSession.update({ where: { id: s.id }, data: { status: 'STOPPED' } });
    await this.db.job.updateMany({
      where: { projectId, jobType: 'preview', status: { in: ['QUEUED', 'RETRYING'] }, payload: { path: ['previewSessionId'], equals: s.id } },
      data: { status: 'CANCELED', finishedAt: new Date(), lockedAt: null },
    });
    await this.jobs.dispatch({ type: 'cleanup', projectId, requestedBy: actorId, payload: (b) => ({ ...b, previewSessionId: s.id }) });
    await this.audit.record({ actorId, action: 'preview.stopped', resourceType: 'preview_session', resourceId: s.id, projectId });
  }
}

const isPreviewInProgress = (err: AppError): boolean =>
  typeof err.details === 'object' && err.details !== null && (err.details as { reason?: unknown }).reason === PREVIEW_IN_PROGRESS;

