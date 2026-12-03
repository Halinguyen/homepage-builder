import { Inject, Injectable } from '@nestjs/common';
import { jobStore, type Db } from '@wp/db';
import { DB } from './infrastructure/platform.js';

/** Worker nối chuỗi công việc (clone -> analyze): tạo job QUEUED kèm payload trong bảng `jobs`, cùng correlationId. */
@Injectable()
export class JobProducer {
  constructor(@Inject(DB) private readonly db: Db) {}

  async enqueueAnalyze(input: { projectId: string; sourceCommitSha: string; correlationId: string; requestedBy: string }): Promise<string> {
    const job = await jobStore.create(this.db, {
      projectId: input.projectId,
      type: 'analyze',
      correlationId: input.correlationId,
      requestedBy: input.requestedBy,
      payload: (b) => ({ ...b, projectId: input.projectId, sourceCommitSha: input.sourceCommitSha }),
    });
    return job.id;
  }
}
