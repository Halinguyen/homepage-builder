import { Inject, Injectable } from '@nestjs/common';
import {
  ErrorCodes,
  projectStatusSchema,
  type AsyncCommandResponse,
  type CreateProjectInput,
  type Page,
  type PaginationQuery,
  type ProjectDto,
  type UpdateProjectInput,
} from '@wp/contracts';
import type { Db, Prisma, Project } from '@wp/db';
import { AppError, notFound } from '../../common/errors.js';
import { decodeCursor, toPage } from '../../common/pagination.js';
import { DB } from '../../infrastructure/database/database.module.js';
import { AuditService } from '../audit/audit.service.js';
import { HUB_CLIENT, type HubCaller, type HubClient } from '../hub/hub.client.js';
import { JobsService } from '../jobs/jobs.service.js';
import { ProjectsRepository } from './projects.repository.js';

export const toProjectDto = (p: Project): ProjectDto => ({
  id: p.id,
  name: p.name,
  templateId: p.templateId,
  sourceCommitSha: p.sourceCommitSha,
  gameId: p.gameId,
  status: projectStatusSchema.parse(p.status),
  createdBy: p.createdBy,
  createdAt: p.createdAt.toISOString(),
  updatedAt: p.updatedAt.toISOString(),
});

/** Clone được khi chưa chạy: DRAFT, READY (clone lại ra commit mới) hoặc FAILED. */
const CLONEABLE = ['DRAFT', 'READY', 'FAILED'];

@Injectable()
export class ProjectsService {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly repo: ProjectsRepository,
    private readonly audit: AuditService,
    private readonly jobs: JobsService,
    @Inject(HUB_CLIENT) private readonly hub: HubClient,
  ) {}

  async create(input: CreateProjectInput, actor: HubCaller): Promise<ProjectDto> {
    const template = await this.db.template.findUnique({ where: { id: input.templateId } });
    if (!template) throw new AppError(ErrorCodes.NotFound, 404, 'Template không tồn tại');
    if (template.status !== 'ACTIVE') throw new AppError(ErrorCodes.Conflict, 409, 'Template đã bị vô hiệu hoá');
    if (input.gameId) await this.assertCanManageGame(actor, input.gameId);

    const project = await this.db.$transaction(async (tx) => {
      const p = await tx.project.create({ data: { name: input.name, templateId: input.templateId, ref: input.ref ?? null, gameId: input.gameId ?? null, createdBy: actor.sub } });
      await this.audit.record(
        {
          actorId: actor.sub,
          action: 'project.created',
          resourceType: 'project',
          resourceId: p.id,
          projectId: p.id,
          changes: { name: p.name, templateId: p.templateId, ...(p.gameId ? { gameId: p.gameId } : {}) },
        },
        tx,
      );
      return p;
    });
    return toProjectDto(project);
  }

  /**
   * PATCH /projects/:id: đổi tên và/hoặc gắn/bỏ game. gameId mới phải nằm trong danh sách game Hub cho phép
   * (giống tạo). Template đọc `GAMEHUBID`/`NEXT_PUBLIC_*` lúc build, nên đổi gameId chỉ có hiệu lực ở lần
   * preview/deploy SAU (bản đang chạy giữ dữ liệu game cũ).
   */
  async update(id: string, input: UpdateProjectInput, actor: HubCaller): Promise<ProjectDto> {
    const current = await this.mustFind(id);
    const gameChanged = input.gameId !== undefined && input.gameId !== current.gameId;
    if (gameChanged && input.gameId) await this.assertCanManageGame(actor, input.gameId);

    const data: Prisma.ProjectUpdateInput = {};
    const changes: Record<string, { from: string | null; to: string | null }> = {};
    if (input.name !== undefined && input.name !== current.name) {
      data.name = input.name;
      changes.name = { from: current.name, to: input.name };
    }
    if (gameChanged) {
      data.gameId = input.gameId ?? null;
      changes.gameId = { from: current.gameId, to: input.gameId ?? null };
    }
    if (Object.keys(data).length === 0) return toProjectDto(current);

    const project = await this.db.$transaction(async (tx) => {
      const p = await tx.project.update({ where: { id }, data });
      await this.audit.record({ actorId: actor.sub, action: 'project.updated', resourceType: 'project', resourceId: id, projectId: id, changes }, tx);
      return p;
    });
    return toProjectDto(project);
  }

  /**
   * Kiểm với Hub ngay trước khi ghi (không cache). Không có quyền -> 403; Hub chưa sẵn sàng/lỗi -> lỗi 503 của
   * `HubClient` đi thẳng ra (không lưu). Bản HTTP hiện luôn 503 `NOT_IMPLEMENTED` tới khi Hub có endpoint.
   */
  private async assertCanManageGame(actor: HubCaller, gameId: string): Promise<void> {
    if (!(await this.hub.canManageGame(actor, gameId))) {
      throw new AppError(ErrorCodes.Forbidden, 403, `Tài khoản không được phép tạo website cho game ${gameId} trên VPlay Hub`, { upstream: 'hub', gameId });
    }
  }

  async list(q: PaginationQuery): Promise<Page<ProjectDto>> {
    return toPage(await this.repo.page(q.limit, decodeCursor(q.cursor)), q.limit, toProjectDto);
  }

  async get(id: string): Promise<ProjectDto> {
    return toProjectDto(await this.mustFind(id));
  }

  /** Dùng nội bộ bởi module khác cần bản ghi đầy đủ (qua service, không qua bảng). */
  async mustFind(id: string): Promise<Project> {
    const p = await this.repo.findById(id);
    if (!p) throw notFound('Project');
    return p;
  }

  /** POST /projects/:id/clone: đưa job clone vào hàng đợi. Worker resolve ref -> commit SHA bất biến rồi enqueue analyze. */
  async clone(id: string, actorId: string): Promise<AsyncCommandResponse> {
    const project = await this.mustFind(id);
    if (!CLONEABLE.includes(project.status)) throw new AppError(ErrorCodes.Conflict, 409, `Project đang ở trạng thái ${project.status}, chưa clone lại được`);

    const res = await this.jobs.dispatch({
      type: 'clone',
      projectId: id,
      requestedBy: actorId,
      payload: (b) => ({ ...b, projectId: id, ref: project.ref ?? undefined }),
    });
    // Chỉ chuyển trạng thái nếu vẫn còn ở trạng thái cũ (conditional update, không ghi đè nếu có ai khác đã đổi).
    await this.db.project.updateMany({ where: { id, status: { in: CLONEABLE } }, data: { status: 'CLONING' } });
    await this.audit.record({ actorId, action: 'project.clone_requested', resourceType: 'project', resourceId: id, projectId: id, changes: { jobId: res.jobId } });
    return res;
  }

  async analysis(id: string): Promise<Prisma.JsonValue> {
    const p = await this.mustFind(id);
    if (!p.analysis) throw new AppError(ErrorCodes.NotFound, 404, 'Chưa có báo cáo phân tích. Hãy clone project trước.');
    return p.analysis;
  }
}
