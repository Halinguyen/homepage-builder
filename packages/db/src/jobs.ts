import { canTransitionJob, DEFAULT_JOB_OPTIONS, jobStatusSchema, type JobPayloads, type JobStatus, type JobType } from '@wp/contracts';
import type { Db } from './client.js';
import { Prisma, type Job } from './generated/client.js';

/** Client thường hoặc client trong `$transaction` (để gom thao tác job vào cùng giao dịch với việc khác). */
export type DbOrTx = Db | Prisma.TransactionClient;

/** Các trạng thái được phép chuyển TỚI `to` (suy ra từ state machine trong @wp/contracts). */
function fromStates(to: JobStatus): JobStatus[] {
  return jobStatusSchema.options.filter((from) => canTransitionJob(from, to));
}

/**
 * Cập nhật trạng thái bằng conditional update: chỉ chuyển nếu trạng thái hiện tại hợp lệ.
 * Trả `true` nếu chuyển được. Hai worker/retry chạy trùng không ghi đè trạng thái cuối của nhau.
 */
async function transition(db: DbOrTx, id: string, to: JobStatus, data: Prisma.JobUpdateManyMutationInput = {}): Promise<boolean> {
  const r = await db.job.updateMany({ where: { id, status: { in: fromStates(to) } }, data: { ...data, status: to } });
  return r.count === 1;
}

/** Backoff mũ: lần thử thứ `attempt` (bắt đầu từ 1) lỗi thì chờ `baseMs * 2^(attempt-1)` trước lần sau. */
export function retryDelayMs(attempt: number, baseMs: number = DEFAULT_JOB_OPTIONS.backoffMs): number {
  return baseMs * 2 ** Math.max(0, attempt - 1);
}

type BasePayload = { jobId: string; correlationId: string; requestedBy: string };

export interface CreateJobInput<T extends JobType = JobType> {
  projectId?: string | null;
  type: T;
  correlationId: string;
  requestedBy: string;
  /** Dựng payload từ id job vừa tạo (payload luôn mang jobId). */
  payload: (base: BasePayload) => JobPayloads[T];
  /** Mặc định `DEFAULT_JOB_OPTIONS.attempts`. */
  maxAttempts?: number;
  /** Chạy trễ: không nhận trước thời điểm này. Mặc định ngay. */
  runAt?: Date;
}

export interface ClaimOptions {
  /** Chỉ nhận job thuộc các loại này. */
  types?: readonly JobType[];
  /** Chỉ nhận trong các job này (chạy tay một job cụ thể, test). */
  ids?: readonly string[];
}

export const jobStore = {
  /**
   * Tạo job QUEUED kèm payload trong cùng giao dịch (tạo rồi ghi payload vì payload cần id do Prisma sinh):
   * worker không bao giờ thấy job QUEUED chưa có payload. Unique index một phần trên (project_id, job_type)
   * có thể từ chối (P2002) khi project đang có job clone/analyze/deploy chạy.
   */
  create<T extends JobType>(db: DbOrTx, input: CreateJobInput<T>): Promise<Job> {
    const run = async (tx: Prisma.TransactionClient) => {
      const job = await tx.job.create({
        data: {
          projectId: input.projectId ?? null,
          jobType: input.type,
          correlationId: input.correlationId,
          requestedBy: input.requestedBy,
          maxAttempts: input.maxAttempts ?? DEFAULT_JOB_OPTIONS.attempts,
          ...(input.runAt ? { runAt: input.runAt } : {}),
        },
      });
      const payload = input.payload({ jobId: job.id, correlationId: input.correlationId, requestedBy: input.requestedBy });
      return tx.job.update({ where: { id: job.id }, data: { payload: payload as Prisma.InputJsonValue } });
    };
    return '$transaction' in db ? db.$transaction(run) : run(db);
  },

  /**
   * Nhận một job đến hạn (QUEUED/RETRYING, run_at <= now) và chuyển RUNNING trong MỘT câu lệnh.
   * `FOR UPDATE SKIP LOCKED`: nhiều worker cùng nhận không bao giờ lấy trùng một job, cũng không chờ nhau.
   * Tăng `attempts`, đặt `locked_at` (lease), giữ `started_at` của lần chạy đầu. Không có job thì trả null.
   */
  async claimNext(db: DbOrTx, opts: ClaimOptions = {}): Promise<Job | null> {
    const filters: Prisma.Sql[] = [];
    if (opts.types) {
      if (opts.types.length === 0) return null;
      filters.push(Prisma.sql`AND job_type IN (${Prisma.join(opts.types as JobType[])})`);
    }
    if (opts.ids) {
      if (opts.ids.length === 0) return null;
      filters.push(Prisma.sql`AND id IN (${Prisma.join(opts.ids.map((id) => Prisma.sql`${id}::uuid`))})`);
    }
    const rows = await db.$queryRaw<{ id: string }[]>`
      UPDATE jobs
      SET status = 'RUNNING', attempts = attempts + 1, locked_at = now(), started_at = coalesce(started_at, now()),
          error_code = NULL, error_message = NULL
      WHERE id = (
        SELECT id FROM jobs
        WHERE status IN ('QUEUED', 'RETRYING') AND run_at <= now() ${Prisma.join(filters, ' ', '', '')}
        ORDER BY run_at, id
        FOR UPDATE SKIP LOCKED
        LIMIT 1
      )
      RETURNING id::text AS id`;
    const id = rows[0]?.id;
    // Đọc lại qua Prisma để có đúng kiểu `Job` (Json, Date...) thay vì tự map cột thô.
    return id ? db.job.findUnique({ where: { id } }) : null;
  },

  /** Cập nhật tiến độ, đồng thời làm mới `locked_at` (heartbeat) để không bị thu hồi lease. */
  async setProgress(db: DbOrTx, id: string, progress: number): Promise<void> {
    await db.job.updateMany({ where: { id, status: 'RUNNING' }, data: { progress: Math.max(0, Math.min(100, Math.round(progress))), lockedAt: new Date() } });
  },

  markSucceeded(db: DbOrTx, id: string): Promise<boolean> {
    return transition(db, id, 'SUCCEEDED', { progress: 100, finishedAt: new Date(), lockedAt: null });
  },

  /** RUNNING -> RETRYING, hẹn lần chạy sau sau `delayMs` (backoff do nơi gọi tính bằng `retryDelayMs`). */
  markRetrying(db: DbOrTx, id: string, code: string, message: string, delayMs: number): Promise<boolean> {
    return transition(db, id, 'RETRYING', { errorCode: code, errorMessage: truncate(message), runAt: new Date(Date.now() + Math.max(0, delayMs)), lockedAt: null });
  },

  markFailed(db: DbOrTx, id: string, code: string, message: string): Promise<boolean> {
    return transition(db, id, 'FAILED', { errorCode: code, errorMessage: truncate(message), finishedAt: new Date(), lockedAt: null });
  },

  /** Chỉ huỷ được khi còn QUEUED hoặc RETRYING (job đang RUNNING thì không). */
  cancel(db: DbOrTx, id: string): Promise<boolean> {
    return transition(db, id, 'CANCELED', { finishedAt: new Date(), lockedAt: null });
  },

  /**
   * Thu hồi lease: job RUNNING không heartbeat quá `leaseSeconds` (worker chết giữa chừng) thì
   * RETRYING (còn lượt, chạy lại ngay) hoặc FAILED `LEASE_EXPIRED` (hết lượt). Trả số job đã thu hồi.
   */
  async recoverStale(db: DbOrTx, leaseSeconds: number): Promise<{ retried: number; failed: number }> {
    const lease = Prisma.sql`status = 'RUNNING' AND locked_at < now() - make_interval(secs => ${leaseSeconds})`;
    const retried = await db.$executeRaw`
      UPDATE jobs SET status = 'RETRYING', locked_at = NULL, run_at = now(),
        error_code = 'LEASE_EXPIRED', error_message = 'Worker mất liên lạc khi đang chạy job, sẽ chạy lại'
      WHERE ${lease} AND attempts < max_attempts`;
    const failed = await db.$executeRaw`
      UPDATE jobs SET status = 'FAILED', locked_at = NULL, finished_at = now(),
        error_code = 'LEASE_EXPIRED', error_message = 'Worker mất liên lạc khi đang chạy job và đã hết lượt thử'
      WHERE ${lease} AND attempts >= max_attempts`;
    return { retried, failed };
  },
};

const truncate = (s: string) => (s.length > 1000 ? `${s.slice(0, 1000)}…` : s);
