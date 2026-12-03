import { Inject, Injectable } from '@nestjs/common';
import type { Db, Job } from '@wp/db';
import type { Logger } from 'pino';
import { DB, LOGGER } from '../infrastructure/platform.js';
import { PREVIEW_RUNTIME, type PreviewRuntime } from '../infrastructure/runtime/preview-runtime.js';
import { JobRunner, type JobHandler } from '../job-runner.js';

@Injectable()
export class CleanupProcessor implements JobHandler {
  readonly type = 'cleanup' as const;

  constructor(
    private readonly runner: JobRunner,
    @Inject(DB) private readonly db: Db,
    @Inject(LOGGER) private readonly log: Logger,
    @Inject(PREVIEW_RUNTIME) private readonly runtime: PreviewRuntime,
  ) {}

  /** Dọn một phiên cụ thể (người dùng bấm dừng). Idempotent: runtime.stop của phiên đã dọn là no-op. */
  async handle(job: Job): Promise<void> {
    await this.runner.run('cleanup', job, async ({ payload }) => {
      if (!payload.previewSessionId) return;
      const s = await this.db.previewSession.findUnique({ where: { id: payload.previewSessionId } });
      if (s?.runtimeId) await this.runtime.stop(s.runtimeId);
    });
  }

  /**
   * Dọn phiên READY đã quá TTL (KIEN_TRUC 10.3: có TTL và cleanup). `JobPoller` gọi định kỳ mỗi CLEANUP_SWEEP_SECONDS.
   * Idempotent (conditional update), nên nhiều worker cùng quét không sao.
   */
  async sweep(): Promise<void> {
    const expired = await this.db.previewSession.findMany({ where: { status: 'READY', expiresAt: { lt: new Date() } }, take: 100 });
    for (const s of expired) {
      if (s.runtimeId) await this.runtime.stop(s.runtimeId).catch((e: Error) => this.log.warn({ sessionId: s.id, err: e.message }, 'dừng runtime lỗi'));
      await this.db.previewSession.updateMany({ where: { id: s.id, status: 'READY' }, data: { status: 'EXPIRED' } });
    }
    if (expired.length > 0) this.log.info({ count: expired.length }, 'đã dọn preview hết hạn');
  }
}
