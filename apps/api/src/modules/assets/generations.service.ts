import { Inject, Injectable } from '@nestjs/common';
import {
  aiGenerationBlockReason,
  aiNeedsTransparency,
  aiOutputMimeFor,
  ErrorCodes,
  generationParamsSchema,
  generationStatusSchema,
  jobStatusSchema,
  presetForSlot,
  projectAnalysisSchema,
  type CreateGenerationRequest,
  type CreateGenerationResponse,
  type GenerationDto,
  type GenerationParams,
  type GenerationQuota,
  type GenerationsPage,
  type GenerationsQuery,
} from '@wp/contracts';
import { Prisma, type AiGeneration, type Asset, type Db, type DbOrTx } from '@wp/db';
import { AppError, isUniqueViolation, notFound } from '../../common/errors.js';
import { ENV, type Env } from '../../config/env.js';
import { DB } from '../../infrastructure/database/database.module.js';
import { OBJECT_STORAGE, type ObjectStorage } from '../../infrastructure/storage/object-storage.js';
import { AuditService } from '../audit/audit.service.js';
import { JobsService } from '../jobs/jobs.service.js';
import { ManifestsService } from '../manifests/manifests.service.js';
import { ProjectsRepository } from '../projects/projects.repository.js';
import { ProjectsService } from '../projects/projects.service.js';

const URL_TTL_SECONDS = 3600;

type GenerationRow = AiGeneration & { assets: Asset[]; job: { status: string } | null };

/** Đầu ngày UTC hiện tại và đầu ngày kế tiếp (hạn mức tính theo ngày UTC). */
function utcDay(now = new Date()): { start: Date; end: Date } {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  return { start, end: new Date(start.getTime() + 86_400_000) };
}

/**
 * Sinh ảnh AI cho slot (docs/architecture/ai-image-generation.md). API KHÔNG gọi provider: chỉ kiểm quyền (controller),
 * slot, hạn mức, idempotency rồi ghi `ai_generations` + job `generate` trong cùng transaction. Worker làm phần còn lại.
 */
@Injectable()
export class GenerationsService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(ENV) private readonly env: Env,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
    private readonly projects: ProjectsService,
    private readonly projectsRepo: ProjectsRepository,
    private readonly manifests: ManifestsService,
    private readonly jobs: JobsService,
    private readonly audit: AuditService,
  ) {}

  async create(projectId: string, input: CreateGenerationRequest, actorId: string): Promise<CreateGenerationResponse> {
    const project = await this.projects.mustFind(projectId);

    // Idempotency trước mọi kiểm tra khác: bấm lại / mạng chập chờn trả đúng generation cũ, không tính hạn mức lần nữa.
    const existing = await this.db.aiGeneration.findUnique({ where: { projectId_idempotencyKey: { projectId, idempotencyKey: input.idempotencyKey } } });
    if (existing) return this.replay(existing, input, actorId);

    const params = await this.paramsFor(projectId, project.analysis, input);
    try {
      return await this.db.$transaction(async (tx) => {
        // Tuần tự hoá theo project (khoá dòng) và theo người dùng (advisory lock) để hai request đua nhau không vượt hạn mức.
        await this.projectsRepo.lock(tx, projectId);
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`ai-gen:${actorId}`}))`;
        const quota = await this.quota(projectId, actorId, tx);
        const over = quota.userUsed + input.count > quota.userLimit ? 'user' : quota.projectUsed + input.count > quota.projectLimit ? 'project' : null;
        if (over) {
          const limit = over === 'user' ? quota.userLimit : quota.projectLimit;
          const used = over === 'user' ? quota.userUsed : quota.projectUsed;
          throw new AppError(
            ErrorCodes.QuotaExceeded,
            429,
            `Vượt hạn mức sinh ảnh AI trong ngày (${over === 'user' ? 'người dùng' : 'project'}: đã dùng ${used}/${limit} ảnh). Còn ${quota.remaining} ảnh, làm mới lúc ${quota.resetAt}`,
            { scope: over, limit, used, remaining: quota.remaining, resetAt: quota.resetAt },
          );
        }

        const gen = await tx.aiGeneration.create({
          data: {
            projectId,
            assetKey: input.assetKey,
            idempotencyKey: input.idempotencyKey,
            provider: 'pending',
            prompt: input.prompt,
            count: input.count,
            params: params as unknown as Prisma.InputJsonValue,
            requestedBy: actorId,
          },
        });
        const res = await this.jobs.dispatch({
          type: 'generate',
          projectId,
          requestedBy: actorId,
          payload: (b) => ({ ...b, projectId, generationId: gen.id }),
          tx,
        });
        await tx.aiGeneration.update({ where: { id: gen.id }, data: { jobId: res.jobId } });
        // Audit ghi prompt (nội dung người dùng nhập) nhưng log ứng dụng thì không.
        await this.audit.record(
          { actorId, action: 'asset.generation_requested', resourceType: 'ai_generation', resourceId: gen.id, projectId, changes: { assetKey: input.assetKey, count: input.count, preset: params.preset, prompt: input.prompt, jobId: res.jobId } },
          tx,
        );
        const used = { ...quota, userUsed: quota.userUsed + input.count, projectUsed: quota.projectUsed + input.count };
        return { ...res, generationId: gen.id, reused: false, quota: { ...used, remaining: Math.max(0, Math.min(used.userLimit - used.userUsed, used.projectLimit - used.projectUsed)) } };
      });
    } catch (err) {
      // Hai request cùng idempotencyKey đua nhau: một bên thắng unique (project_id, idempotency_key), bên kia đọc lại.
      if (isUniqueViolation(err)) {
        const again = await this.db.aiGeneration.findUnique({ where: { projectId_idempotencyKey: { projectId, idempotencyKey: input.idempotencyKey } } });
        if (again) return this.replay(again, input, actorId);
      }
      throw err;
    }
  }

  async list(projectId: string, query: GenerationsQuery, actorId: string): Promise<GenerationsPage> {
    await this.projects.mustFind(projectId);
    const rows = await this.db.aiGeneration.findMany({
      where: { projectId, ...(query.assetKey ? { assetKey: query.assetKey } : {}), ...(query.cursor ? { id: { lt: query.cursor } } : {}) },
      orderBy: { id: 'desc' },
      take: query.limit + 1,
      include: { assets: { where: { status: 'READY' }, orderBy: { originalFilename: 'asc' } } },
    });
    const page = rows.slice(0, query.limit);
    const jobs = await this.jobStatuses(page);
    return {
      items: await Promise.all(page.map((g) => this.toDto({ ...g, job: g.jobId ? (jobs.get(g.jobId) ?? null) : null }))),
      nextCursor: rows.length > query.limit ? page[page.length - 1]!.id : null,
      quota: await this.quota(projectId, actorId),
      urlsExpireAt: new Date(Date.now() + URL_TTL_SECONDS * 1000).toISOString(),
    };
  }

  async get(projectId: string, generationId: string): Promise<GenerationDto> {
    const g = await this.db.aiGeneration.findFirst({ where: { id: generationId, projectId }, include: { assets: { where: { status: 'READY' }, orderBy: { originalFilename: 'asc' } } } });
    if (!g) throw notFound('Generation');
    const jobs = await this.jobStatuses([g]);
    return this.toDto({ ...g, job: g.jobId ? (jobs.get(g.jobId) ?? null) : null });
  }

  /** Hạn mức hôm nay (UTC): cộng `count` của generation chưa FAILED theo người dùng và theo project. */
  async quota(projectId: string, actorId: string, db: DbOrTx = this.db): Promise<GenerationQuota> {
    const { start, end } = utcDay();
    const notFailed = { createdAt: { gte: start }, status: { not: 'FAILED' } };
    const [u, p] = await Promise.all([
      db.aiGeneration.aggregate({ where: { requestedBy: actorId, ...notFailed }, _sum: { count: true } }),
      db.aiGeneration.aggregate({ where: { projectId, ...notFailed }, _sum: { count: true } }),
    ]);
    const userUsed = u._sum.count ?? 0;
    const projectUsed = p._sum.count ?? 0;
    const userLimit = this.env.AI_IMAGE_QUOTA_USER_PER_DAY;
    const projectLimit = this.env.AI_IMAGE_QUOTA_PROJECT_PER_DAY;
    return { userLimit, userUsed, projectLimit, projectUsed, remaining: Math.max(0, Math.min(userLimit - userUsed, projectLimit - projectUsed)), resetAt: end.toISOString() };
  }

  /** Slot phải do detector tìm ra, có kích thước, không phải slot chữ; MIME ra lấy theo slot hoặc giao của nhóm đã gộp. */
  private async paramsFor(projectId: string, analysis: unknown, input: CreateGenerationRequest): Promise<GenerationParams> {
    const parsed = projectAnalysisSchema.safeParse(analysis);
    const assetMap = parsed.success ? parsed.data.assetMap : null;
    if (!assetMap) throw new AppError(ErrorCodes.AnalysisNotReady, 409, 'Chưa có kết quả nhận diện asset cho project này');
    const slot = assetMap.slots.find((s) => s.key === input.assetKey);
    if (!slot) throw new AppError(ErrorCodes.Validation, 400, 'Slot không có trong kết quả nhận diện của project');
    const blocked = aiGenerationBlockReason(slot);
    if (blocked) throw new AppError(ErrorCodes.Validation, 400, blocked, { reason: 'AI_NOT_SUPPORTED' });

    const preset = input.preset === 'auto' ? presetForSlot(slot) : input.preset;
    const transparent = aiNeedsTransparency(preset, slot.mimeType);
    const group = await this.manifests.mergedGroupOf(projectId, analysis, slot.key);
    const acceptedMime = group ? group.acceptedMime : slot.acceptedMime;
    const outputMime = aiOutputMimeFor(acceptedMime, transparent);
    if (!outputMime) throw new AppError(ErrorCodes.Validation, 400, `${group ? 'Nhóm' : 'Slot'} chỉ nhận ${acceptedMime.join(', ')}: không sinh được ảnh định dạng này`);
    const colors = slot.page && slot.section ? (assetMap.colors.bySection[`${slot.page}.${slot.section}`] ?? []) : [];
    return generationParamsSchema.parse({
      preset,
      width: slot.width!,
      height: slot.height!,
      acceptedMime,
      outputMime,
      transparent,
      originalMime: slot.mimeType,
      section: slot.section,
      colors: colors.slice(0, 5),
      groupKeys: group ? group.slotKeys : null,
    });
  }

  /** Trùng idempotencyKey: cùng nội dung -> trả generation cũ (202, `reused`), khác nội dung -> 409. */
  private async replay(g: AiGeneration, input: CreateGenerationRequest, actorId: string): Promise<CreateGenerationResponse> {
    const params = generationParamsSchema.safeParse(g.params);
    const same = g.assetKey === input.assetKey && g.prompt === input.prompt && g.count === input.count && (input.preset === 'auto' || (params.success && params.data.preset === input.preset));
    if (!same) throw new AppError(ErrorCodes.Conflict, 409, 'idempotencyKey đã dùng cho một yêu cầu sinh ảnh khác', { generationId: g.id });
    const jobId = g.jobId!;
    const job = await this.db.job.findUnique({ where: { id: jobId }, select: { status: true } });
    return { jobId, status: jobStatusSchema.parse(job?.status ?? 'QUEUED'), statusUrl: `/api/v1/jobs/${jobId}`, generationId: g.id, reused: true, quota: await this.quota(g.projectId, actorId) };
  }

  private async jobStatuses(gens: Pick<AiGeneration, 'jobId'>[]): Promise<Map<string, { status: string }>> {
    const ids = gens.map((g) => g.jobId).filter((x): x is string => !!x);
    if (!ids.length) return new Map();
    const rows = await this.db.job.findMany({ where: { id: { in: ids } }, select: { id: true, status: true } });
    return new Map(rows.map((r) => [r.id, { status: r.status }]));
  }

  private async toDto(g: GenerationRow): Promise<GenerationDto> {
    const params = generationParamsSchema.safeParse(g.params);
    const p = params.success ? params.data : null;
    const candidates = g.status === 'SUCCEEDED' ? g.assets : [];
    return {
      id: g.id,
      projectId: g.projectId,
      assetKey: g.assetKey,
      status: generationStatusSchema.parse(g.status),
      prompt: g.prompt,
      preset: p?.preset ?? 'illustration',
      count: g.count,
      width: p?.width ?? 0,
      height: p?.height ?? 0,
      outputMime: p?.outputMime ?? '',
      provider: g.provider,
      model: g.model,
      jobId: g.jobId,
      jobStatus: g.job ? jobStatusSchema.parse(g.job.status) : null,
      errorCode: g.errorCode,
      errorMessage: g.errorMessage,
      warnings: Array.isArray(g.warnings) ? g.warnings.filter((w): w is string => typeof w === 'string') : [],
      candidates: await Promise.all(
        candidates.map(async (a) => ({
          assetId: a.id,
          objectKey: a.objectKey,
          mimeType: a.mimeType,
          sizeBytes: Number(a.sizeBytes),
          url: await this.storage.presignGet({ key: a.objectKey, expiresInSeconds: URL_TTL_SECONDS }),
        })),
      ),
      requestedBy: g.requestedBy,
      createdAt: g.createdAt.toISOString(),
      finishedAt: g.finishedAt?.toISOString() ?? null,
    };
  }
}
