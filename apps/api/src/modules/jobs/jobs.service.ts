import { Inject, Injectable } from '@nestjs/common';
import { ErrorCodes, jobStatusSchema, jobTypeSchema, type AsyncCommandResponse, type JobDto, type JobPayloads, type JobType } from '@wp/contracts';
import { jobStore, type Db, type DbOrTx, type Job } from '@wp/db';
import { AppError, isUniqueViolation, notFound } from '../../common/errors.js';
import { requestContext } from '../../common/request-context.js';
import { DB } from '../../infrastructure/database/database.module.js';

export const toJobDto = (j: Job): JobDto => ({
  id: j.id,
  projectId: j.projectId,
  type: jobTypeSchema.parse(j.jobType),
  status: jobStatusSchema.parse(j.status),
  progress: j.progress,
  errorCode: j.errorCode,
  errorMessage: j.errorMessage,
  startedAt: j.startedAt?.toISOString() ?? null,
  finishedAt: j.finishedAt?.toISOString() ?? null,
  createdAt: j.createdAt.toISOString(),
});

type BasePayload = { jobId: string; correlationId: string; requestedBy: string };

/** Trạng thái job còn hoạt động: khớp điều kiện của các unique index một phần trên `jobs`. */
export const ACTIVE_JOB_STATUSES = ['QUEUED', 'RUNNING', 'RETRYING'] as const;

/** Job đang chạy, trả kèm lỗi 409 (`details.activeJob`) để client theo dõi tiếp thay vì báo lỗi chung. */
export interface ActiveJobRef {
  jobId: string;
  type: JobType;
  status: string;
  statusUrl: string;
}

export const toActiveJobRef = (j: Pick<Job, 'id' | 'jobType' | 'status'>): ActiveJobRef => ({
  jobId: j.id,
  type: jobTypeSchema.parse(j.jobType),
  status: j.status,
  statusUrl: `/api/v1/jobs/${j.id}`,
});

/** `previewSessionId` trong payload của job preview (null với loại job khác hoặc payload lạ). */
export function previewSessionIdOf(job: Pick<Job, 'jobType' | 'payload'>): string | null {
  if (job.jobType !== 'preview' || typeof job.payload !== 'object' || job.payload === null || Array.isArray(job.payload)) return null;
  const id = (job.payload as Record<string, unknown>).previewSessionId;
  return typeof id === 'string' ? id : null;
}

@Injectable()
export class JobsService {
  constructor(@Inject(DB) private readonly db: Db) {}

  /**
   * Tạo bản ghi `jobs` (QUEUED) kèm payload trong một giao dịch: bảng `jobs` chính là hàng đợi, worker tự nhận.
   * Project đang có job clone/analyze/deploy/preview chạy thì unique index một phần từ chối -> 409,
   * `details.activeJob` là job đang chạy (nếu đọc được).
   * correlationId lấy từ request để nối trace API -> worker.
   * `tx`: tạo job trong transaction của nơi gọi (vd. cùng phiên preview); lỗi thì cả hai cùng rollback.
   */
  async dispatch<T extends JobType>(opts: {
    type: T;
    projectId?: string | null;
    requestedBy: string;
    payload: (base: BasePayload) => JobPayloads[T];
    tx?: DbOrTx;
  }): Promise<AsyncCommandResponse> {
    const correlationId = requestContext.get()?.correlationId ?? crypto.randomUUID();
    const job = await jobStore
      .create(opts.tx ?? this.db, { projectId: opts.projectId, type: opts.type, correlationId, requestedBy: opts.requestedBy, payload: opts.payload })
      .catch(async (err: unknown) => {
        if (!isUniqueViolation(err)) throw err;
        // Đọc bằng kết nối riêng: transaction của nơi gọi (nếu có) đã hỏng sau lỗi unique.
        const active = opts.projectId ? await this.findActive(opts.projectId, opts.type) : null;
        throw new AppError(
          ErrorCodes.Conflict,
          409,
          `Đang có việc cùng loại (${opts.type}) chạy cho project này, hãy chờ xong`,
          active ? { activeJob: toActiveJobRef(active) } : undefined,
        );
      });
    return { jobId: job.id, status: 'QUEUED', statusUrl: `/api/v1/jobs/${job.id}` };
  }

  /** Job đang hoạt động (QUEUED/RUNNING/RETRYING) cùng loại của project, mới nhất trước. */
  findActive(projectId: string, type: JobType, db: DbOrTx = this.db): Promise<Job | null> {
    return db.job.findFirst({ where: { projectId, jobType: type, status: { in: [...ACTIVE_JOB_STATUSES] } }, orderBy: { createdAt: 'desc' } });
  }

  async get(id: string): Promise<JobDto> {
    const job = await this.db.job.findUnique({ where: { id } });
    if (!job) throw notFound('Job');
    return toJobDto(job);
  }

  /** Chỉ huỷ được job còn QUEUED/RETRYING. */
  async cancel(id: string): Promise<JobDto> {
    const job = await this.db.job.findUnique({ where: { id } });
    if (!job) throw notFound('Job');
    // Conditional update là đủ: worker chỉ nhận job QUEUED/RETRYING nên job đã huỷ không bao giờ chạy.
    if (!(await jobStore.cancel(this.db, id))) throw new AppError(ErrorCodes.Conflict, 409, 'Job đã chạy hoặc đã kết thúc, không huỷ được');
    // Huỷ job preview thì phiên của nó không bao giờ được dựng: dừng phiên luôn, không để QUEUED mồ côi.
    const sessionId = previewSessionIdOf(job);
    if (sessionId) await this.db.previewSession.updateMany({ where: { id: sessionId, status: { in: ['QUEUED', 'BUILDING'] } }, data: { status: 'STOPPED' } });
    return this.get(id);
  }
}
