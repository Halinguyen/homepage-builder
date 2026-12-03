import { Inject, Injectable } from '@nestjs/common';
import { NonRetryableJobError } from '@wp/contracts';
import type { Db, Job } from '@wp/db';
import { ENV, type Env } from '../config/env.js';
import { DEPLOY_TARGET, type DeployTarget } from '../infrastructure/deploy/deploy-target.js';
import { DB, EventPublisher } from '../infrastructure/platform.js';
import { apiModeOf, templateBuildEnv } from '../infrastructure/template-env.js';
import { JobRunner, type JobHandler } from '../job-runner.js';

@Injectable()
export class DeployProcessor implements JobHandler {
  readonly type = 'deploy' as const;

  constructor(
    private readonly runner: JobRunner,
    private readonly events: EventPublisher,
    @Inject(DB) private readonly db: Db,
    @Inject(DEPLOY_TARGET) private readonly target: DeployTarget,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /**
   * Release pipeline (KIEN_TRUC 12.1): build artifact -> release -> ghi kết quả. Rollback có sẵn `artifactRef`
   * nên bỏ qua bước build. Deployment trước vẫn chạy nếu bước này thất bại (không có bước nào gỡ bản cũ).
   */
  async handle(job: Job): Promise<void> {
    await this.runner.run(
      'deploy',
      job,
      async ({ payload, progress, log }) => {
        const ctx = { correlationId: payload.correlationId, projectId: payload.projectId, jobId: payload.jobId };
        const d = await this.db.deployment.findUnique({ where: { id: payload.deploymentId } });
        if (!d) throw new NonRetryableJobError('DEPLOYMENT_NOT_FOUND', 'Deployment không tồn tại');
        if (d.status === 'SUCCEEDED') return; // idempotent

        await this.db.deployment.updateMany({ where: { id: d.id, status: { in: ['QUEUED', 'BUILDING', 'DEPLOYING'] } }, data: { status: 'BUILDING' } });
        await this.events.publish('deployment.started', ctx, { deploymentId: d.id });
        await progress(15);

        // Rollback dùng lại artifact (env đã nhúng lúc build, kể cả gameId cũ). Build mới đọc gameId hiện tại của project.
        let artifactRef = d.artifactRef;
        if (!artifactRef) {
          const project = await this.db.project.findUnique({ where: { id: payload.projectId }, select: { gameId: true } });
          // TODO(Phase 8): APP_URL = domain deploy khi có bước nhập thông tin deploy (luồng clone bước 6).
          const buildEnv = templateBuildEnv({ gameId: project?.gameId ?? null }, this.env);
          log.info({ apiMode: apiModeOf(buildEnv), gameId: project?.gameId ?? null }, 'env build template cho deploy');
          artifactRef = (await this.target.build({ projectId: payload.projectId, manifestVersion: d.manifestVersion, sourceCommitSha: d.sourceCommitSha, buildEnv })).artifactRef;
        }
        await this.db.deployment.updateMany({ where: { id: d.id, status: 'BUILDING' }, data: { status: 'DEPLOYING', artifactRef } });
        await progress(60);

        const released = await this.target.release({ projectId: payload.projectId, artifactRef });
        await this.db.deployment.updateMany({
          where: { id: d.id, status: 'DEPLOYING' },
          data: { status: 'SUCCEEDED', targetRef: released.targetRef, deploymentUrl: released.url, finishedAt: new Date() },
        });
        await this.events.publish('deployment.completed', ctx, { deploymentId: d.id, artifactRef, deploymentUrl: released.url });
      },
      async (payload, err) => {
        await this.db.deployment.updateMany({ where: { id: payload.deploymentId, status: { in: ['QUEUED', 'BUILDING', 'DEPLOYING'] } }, data: { status: 'FAILED', finishedAt: new Date() } });
        await this.events.publish('deployment.failed', { correlationId: payload.correlationId, projectId: payload.projectId, jobId: payload.jobId }, { deploymentId: payload.deploymentId, error: err.message });
      },
    );
  }
}
