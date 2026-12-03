import { Inject, Injectable } from '@nestjs/common';
import { NonRetryableJobError } from '@wp/contracts';
import type { Db, Job } from '@wp/db';
import { GIT_PROVIDER, type GitProvider } from '../infrastructure/git/git-provider.js';
import { DB, EventPublisher } from '../infrastructure/platform.js';
import { JobProducer } from '../job-producer.js';
import { JobRunner, type JobHandler } from '../job-runner.js';

@Injectable()
export class CloneProcessor implements JobHandler {
  readonly type = 'clone' as const;

  constructor(
    private readonly runner: JobRunner,
    private readonly producer: JobProducer,
    private readonly events: EventPublisher,
    @Inject(DB) private readonly db: Db,
    @Inject(GIT_PROVIDER) private readonly git: GitProvider,
  ) {}

  /**
   * Pin source: resolve ref thành commit SHA bất biến rồi lưu vào project (KIEN_TRUC 6.1, 19.2).
   * Base chỉ resolve SHA qua `git ls-remote`; clone vật lý vào workspace cô lập là phase Preview MVP.
   * Không sửa source repository gốc.
   */
  async handle(job: Job): Promise<void> {
    await this.runner.run(
      'clone',
      job,
      async ({ payload, progress, log }) => {
        const ctx = { correlationId: payload.correlationId, projectId: payload.projectId, jobId: payload.jobId };
        const project = await this.db.project.findUnique({ where: { id: payload.projectId }, include: { template: { include: { repository: true } } } });
        if (!project) throw new NonRetryableJobError('PROJECT_NOT_FOUND', 'Project không tồn tại');
        const repo = project.template.repository;

        await this.events.publish('project.clone.started', ctx, { ref: payload.ref ?? repo.defaultBranch });
        await progress(10);

        const sha = await this.git.resolveRef({ remoteUrl: repo.remoteUrl, ref: payload.ref ?? repo.defaultBranch, credentialRef: repo.credentialRef });
        log.info({ sha: sha.slice(0, 12) }, 'đã resolve ref');
        await progress(60);

        // Chỉ ghi nếu project vẫn đang CLONING (không đè trạng thái nếu có ai đã đổi).
        const updated = await this.db.project.updateMany({ where: { id: project.id, status: { in: ['CLONING', 'DRAFT'] } }, data: { sourceCommitSha: sha, status: 'ANALYZING' } });
        if (updated.count === 0) {
          log.warn('project không còn ở trạng thái chờ clone, bỏ qua');
          return;
        }
        await this.events.publish('project.clone.completed', ctx, { sourceCommitSha: sha });
        await this.producer.enqueueAnalyze({ projectId: project.id, sourceCommitSha: sha, correlationId: payload.correlationId, requestedBy: payload.requestedBy });
        await progress(95);
      },
      async (payload) => {
        await this.db.project.updateMany({ where: { id: payload.projectId, status: { in: ['CLONING', 'ANALYZING'] } }, data: { status: 'FAILED' } });
      },
    );
  }
}
