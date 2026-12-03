import { Inject, Injectable } from '@nestjs/common';
import type { Db, Job } from '@wp/db';
import { ENV, type Env } from '../config/env.js';
import { DB, EventPublisher } from '../infrastructure/platform.js';
import { PREVIEW_RUNTIME, type PreviewRuntime } from '../infrastructure/runtime/preview-runtime.js';
import { apiModeOf, templateBuildEnv } from '../infrastructure/template-env.js';
import { JobRunner, type JobHandler } from '../job-runner.js';

export function previewUrl(env: Pick<Env, 'PREVIEW_BASE_DOMAIN'>, sessionId: string): string {
  const scheme = env.PREVIEW_BASE_DOMAIN.endsWith('.localhost') || env.PREVIEW_BASE_DOMAIN === 'localhost' ? 'http' : 'https';
  // Hostname riêng cho mỗi phiên, khác origin dashboard (KIEN_TRUC 10.5, 14.4).
  return `${scheme}://p-${sessionId}.${env.PREVIEW_BASE_DOMAIN}`;
}

@Injectable()
export class PreviewProcessor implements JobHandler {
  readonly type = 'preview' as const;

  constructor(
    private readonly runner: JobRunner,
    private readonly events: EventPublisher,
    @Inject(DB) private readonly db: Db,
    @Inject(ENV) private readonly env: Env,
    @Inject(PREVIEW_RUNTIME) private readonly runtime: PreviewRuntime,
  ) {}

  async handle(job: Job): Promise<void> {
    await this.runner.run(
      'preview',
      job,
      async ({ payload, progress, log }) => {
        const ctx = { correlationId: payload.correlationId, projectId: payload.projectId, jobId: payload.jobId };
        const session = await this.db.previewSession.findUnique({ where: { id: payload.previewSessionId } });
        // Idempotent: retry sau khi đã READY, hoặc người dùng đã dừng phiên, thì không làm gì thêm.
        if (!session || ['READY', 'STOPPED', 'EXPIRED'].includes(session.status)) {
          log.info({ status: session?.status }, 'phiên preview không cần xử lý');
          return;
        }

        await this.db.previewSession.updateMany({ where: { id: session.id, status: { in: ['QUEUED', 'BUILDING'] } }, data: { status: 'BUILDING' } });
        await this.events.publish('preview.build.started', ctx, { previewSessionId: session.id });
        await progress(20);

        // gameId đọc từ project lúc build (template nhúng vào bundle): đổi gameId thì phải dựng preview mới.
        const project = await this.db.project.findUnique({ where: { id: payload.projectId }, select: { gameId: true } });
        const url = previewUrl(this.env, session.id);
        const buildEnv = templateBuildEnv({ gameId: project?.gameId ?? null, appUrl: url }, this.env);
        log.info({ apiMode: apiModeOf(buildEnv), gameId: project?.gameId ?? null }, 'env build template cho preview');

        const { runtimeId } = await this.runtime.start({ sessionId: session.id, projectId: payload.projectId, manifestVersion: payload.manifestVersion, sourceCommitSha: payload.sourceCommitSha, buildEnv });
        await progress(80);

        const expiresAt = new Date(Date.now() + this.env.PREVIEW_DEFAULT_TTL_SECONDS * 1000);
        // Chỉ READY nếu phiên vẫn đang BUILDING; nếu bị dừng trong lúc build thì dọn runtime vừa tạo.
        const ready = await this.db.previewSession.updateMany({ where: { id: session.id, status: 'BUILDING' }, data: { status: 'READY', runtimeId, previewUrl: url, expiresAt } });
        if (ready.count === 0) {
          await this.runtime.stop(runtimeId);
          return;
        }
        await this.events.publish('preview.ready', ctx, { previewSessionId: session.id, previewUrl: url, driver: this.runtime.driver });
      },
      async (payload, err) => {
        await this.db.previewSession.updateMany({ where: { id: payload.previewSessionId, status: { in: ['QUEUED', 'BUILDING'] } }, data: { status: 'FAILED' } });
        await this.events.publish('preview.failed', { correlationId: payload.correlationId, projectId: payload.projectId, jobId: payload.jobId }, { previewSessionId: payload.previewSessionId, error: err.message });
      },
    );
  }
}
