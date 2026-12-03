import { Inject, Injectable } from '@nestjs/common';
import { NonRetryableJobError, jobPayloadSchemas, type JobPayloads, type JobType } from '@wp/contracts';
import { jobStore, retryDelayMs, type Db, type Job } from '@wp/db';
import type { Logger } from 'pino';
import { ENV, type Env } from './config/env.js';
import { jobContext } from './logger.js';
import { DB, EventPublisher, LOGGER } from './infrastructure/platform.js';

export interface JobHandlerContext<T extends JobType> {
  payload: JobPayloads[T];
  progress(percent: number): Promise<void>;
  log: Logger;
}

/** Handler cho một loại job; `JobPoller` gọi `handle` với job đã được nhận (RUNNING). */
export interface JobHandler {
  readonly type: JobType;
  handle(job: Job): Promise<void>;
}

/**
 * Khung chạy chung cho mọi handler (KIEN_TRUC 11.3-11.4). Job đến đây đã được `jobStore.claimNext` chuyển RUNNING
 * (job đã huỷ hoặc đã xong không bao giờ được nhận):
 *  - validate payload bằng schema dùng chung; sai -> FAILED, không retry
 *  - lỗi tạm thời -> RETRYING, hẹn lại theo backoff mũ (cột `run_at`); hết lượt (`max_attempts`) hoặc lỗi không retry được -> FAILED
 *  - heartbeat định kỳ (`locked_at`) để job chạy lâu không bị coi là worker chết
 *  - mọi dòng log trong handler mang jobId/correlationId
 * Không ném lỗi ra ngoài: kết quả nằm ở trạng thái bản ghi `jobs`.
 */
@Injectable()
export class JobRunner {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(LOGGER) private readonly log: Logger,
    @Inject(ENV) private readonly env: Env,
    private readonly events: EventPublisher,
  ) {}

  async run<T extends JobType>(
    type: T,
    job: Job,
    handler: (ctx: JobHandlerContext<T>) => Promise<void>,
    /** Gọi khi job FAILED hẳn (hết lượt hoặc lỗi không retry): cập nhật trạng thái domain tương ứng. */
    onFailed?: (payload: JobPayloads[T], error: Error) => Promise<void>,
  ): Promise<void> {
    const parsed = jobPayloadSchemas[type].safeParse(job.payload);
    if (!parsed.success) {
      this.log.error({ jobId: job.id, type, issues: parsed.error.issues.map((i) => i.path.join('.')) }, 'payload không hợp lệ');
      await jobStore.markFailed(this.db, job.id, 'INVALID_PAYLOAD', 'Payload không hợp lệ');
      return;
    }
    const payload = parsed.data as JobPayloads[T];
    const projectId = 'projectId' in payload ? (payload.projectId as string) : undefined;
    const base = { correlationId: payload.correlationId, projectId, jobId: job.id };

    return jobContext.run({ jobId: job.id, correlationId: payload.correlationId, ...(projectId ? { projectId } : {}) }, async () => {
      const attempt = job.attempts;
      await this.events.publish('job.updated', base, { status: 'RUNNING', progress: 0, attempt });
      this.log.info({ type, attempt }, 'bắt đầu job');

      // Heartbeat: làm mới lease mỗi 1/3 thời hạn kể cả khi handler không báo tiến độ.
      let lastProgress = 0;
      const heartbeat = setInterval(() => {
        jobStore.setProgress(this.db, job.id, lastProgress).catch((e: Error) => this.log.warn({ err: e.message }, 'heartbeat lỗi'));
      }, (this.env.JOB_LEASE_SECONDS * 1000) / 3);

      try {
        await handler({
          payload,
          log: this.log,
          progress: async (percent) => {
            lastProgress = percent;
            await jobStore.setProgress(this.db, job.id, percent);
            await this.events.publish('job.updated', base, { status: 'RUNNING', progress: percent, attempt });
          },
        });
        await jobStore.markSucceeded(this.db, job.id);
        await this.events.publish('job.updated', base, { status: 'SUCCEEDED', progress: 100, attempt });
        this.log.info({ type }, 'job thành công');
      } catch (err) {
        const retryable = !(err instanceof NonRetryableJobError);
        const code = err instanceof NonRetryableJobError ? err.code : 'JOB_ERROR';
        const message = err instanceof Error ? err.message : String(err);

        if (retryable && attempt < job.maxAttempts) {
          await jobStore.markRetrying(this.db, job.id, code, message, retryDelayMs(attempt, this.env.JOB_BACKOFF_MS));
          await this.events.publish('job.updated', base, { status: 'RETRYING', attempt, errorCode: code });
          this.log.warn({ type, attempt, err: message }, 'job lỗi tạm thời, sẽ thử lại');
          return;
        }
        await jobStore.markFailed(this.db, job.id, code, message);
        await onFailed?.(payload, err instanceof Error ? err : new Error(message)).catch((e: Error) => this.log.error({ err: e.message }, 'onFailed lỗi'));
        await this.events.publish('job.updated', base, { status: 'FAILED', attempt, errorCode: code });
        this.log.error({ type, attempt, err: message }, 'job thất bại');
      } finally {
        clearInterval(heartbeat);
      }
    });
  }
}
