import { Inject, Injectable, type OnApplicationBootstrap, type OnModuleDestroy } from '@nestjs/common';
import type { JobType } from '@wp/contracts';
import { jobStore, type Db, type Job } from '@wp/db';
import type { Logger } from 'pino';
import { ENV, type Env } from './config/env.js';
import { DB, LOGGER } from './infrastructure/platform.js';
import type { JobHandler } from './job-runner.js';
import { AnalyzeProcessor } from './processors/analyze.processor.js';
import { CleanupProcessor } from './processors/cleanup.processor.js';
import { CloneProcessor } from './processors/clone.processor.js';
import { DeployProcessor } from './processors/deploy.processor.js';
import { PreviewProcessor } from './processors/preview.processor.js';
import { GenerateProcessor } from './processors/generate.processor.js';

/** Chu kỳ quét thu hồi lease: không quá 60s, và đủ dày so với thời hạn lease. */
const RECOVER_EVERY_MS = (leaseSeconds: number) => Math.min(60_000, (leaseSeconds * 1000) / 3);
/** Quét ảnh AI ứng viên quá hạn giữ: mỗi giờ là đủ (thời hạn tính bằng ngày). */
const AI_CANDIDATE_SWEEP_MS = 60 * 60_000;

/**
 * Hàng đợi trên Postgres (thay BullMQ/Redis): WORKER_CONCURRENCY vòng lặp, mỗi vòng `claimNext`
 * (FOR UPDATE SKIP LOCKED) -> giao cho handler theo `job_type` -> lặp lại; không có job thì nghỉ JOB_POLL_MS.
 * Kèm hai tác vụ định kỳ: thu hồi job mất lease (worker chết) và quét preview hết hạn.
 * Tắt (SIGTERM): ngừng nhận job mới, chờ các job đang chạy xong rồi mới đóng DB.
 */
@Injectable()
export class JobPoller implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly handlers: Map<string, JobHandler>;
  private stopping = false;
  private loops: Promise<void>[] = [];
  private timers: NodeJS.Timeout[] = [];
  private readonly wakers = new Set<() => void>();

  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(LOGGER) private readonly log: Logger,
    @Inject(ENV) private readonly env: Env,
    clone: CloneProcessor,
    analyze: AnalyzeProcessor,
    preview: PreviewProcessor,
    deploy: DeployProcessor,
    private readonly cleanup: CleanupProcessor,
    private readonly generate: GenerateProcessor,
  ) {
    this.handlers = new Map<string, JobHandler>([clone, analyze, preview, deploy, cleanup, generate].map((h) => [h.type, h]));
  }

  onApplicationBootstrap(): void {
    const types = [...this.handlers.keys()] as JobType[];
    this.loops = Array.from({ length: this.env.WORKER_CONCURRENCY }, () => this.loop(types));
    this.every(RECOVER_EVERY_MS(this.env.JOB_LEASE_SECONDS), () => this.recover());
    this.every(this.env.CLEANUP_SWEEP_SECONDS * 1000, () => this.cleanup.sweep());
    this.every(AI_CANDIDATE_SWEEP_MS, async () => void (await this.generate.sweepCandidates()));
    this.recover().catch((e: Error) => this.log.error({ err: e.message }, 'thu hồi lease lỗi'));
    this.log.info({ concurrency: this.env.WORKER_CONCURRENCY, pollMs: this.env.JOB_POLL_MS }, 'worker bắt đầu nhận job');
  }

  /** Chạy trước khi các provider đóng DB: ngừng nhận job, chờ job đang chạy xong. */
  async onModuleDestroy(): Promise<void> {
    this.stopping = true;
    this.timers.forEach(clearInterval);
    this.wakers.forEach((wake) => wake());
    await Promise.all(this.loops);
    this.log.info('worker đã dừng nhận job');
  }

  private async loop(types: JobType[]): Promise<void> {
    while (!this.stopping) {
      let job: Job | null = null;
      try {
        job = await jobStore.claimNext(this.db, { types });
      } catch (e) {
        this.log.error({ err: (e as Error).message }, 'nhận job lỗi');
      }
      if (job) await this.dispatch(job);
      else await this.sleep(this.env.JOB_POLL_MS);
    }
  }

  private async dispatch(job: Job): Promise<void> {
    const handler = this.handlers.get(job.jobType);
    try {
      if (!handler) {
        await jobStore.markFailed(this.db, job.id, 'UNKNOWN_JOB_TYPE', `Worker không có handler cho ${job.jobType}`);
        return;
      }
      await handler.handle(job);
    } catch (e) {
      // JobRunner tự ghi trạng thái; tới đây là lỗi ngoài khung (vd. mất DB): để lease hết hạn rồi thu hồi.
      this.log.error({ jobId: job.id, type: job.jobType, err: (e as Error).message }, 'xử lý job lỗi ngoài JobRunner');
    }
  }

  private async recover(): Promise<void> {
    const r = await jobStore.recoverStale(this.db, this.env.JOB_LEASE_SECONDS);
    if (r.retried + r.failed > 0) this.log.warn(r, 'đã thu hồi job mất lease');
  }

  private every(ms: number, fn: () => Promise<void>): void {
    this.timers.push(
      setInterval(() => {
        if (!this.stopping) fn().catch((e: Error) => this.log.error({ err: e.message }, 'tác vụ định kỳ lỗi'));
      }, ms),
    );
  }

  /** Nghỉ, nhưng thức dậy ngay khi tắt. */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
      const done = () => {
        clearTimeout(t);
        this.wakers.delete(done);
        resolve();
      };
      const t = setTimeout(done, ms);
      this.wakers.add(done);
    });
  }
}
