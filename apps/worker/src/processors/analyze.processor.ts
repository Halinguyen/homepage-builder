import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Inject, Injectable, Optional } from '@nestjs/common';
import { detectStatic, toAssetMap, type DetectedAsset } from '@wp/asset-detector';
import { NonRetryableJobError, projectAnalysisSchema, type ProjectAnalysis } from '@wp/contracts';
import type { Db, Job, Prisma } from '@wp/db';
import { OBJECT_STORAGE, type ObjectStorage } from '@wp/storage';
import { DB, EventPublisher } from '../infrastructure/platform.js';
import { TEMPLATE_SOURCE, type TemplateSource } from '../infrastructure/source/template-source.js';
import { JobRunner, type JobHandler } from '../job-runner.js';

const UPLOAD_CONCURRENCY = 8;

/** Vị trí bản sao ảnh gốc: theo template + commit, dùng chung cho mọi project cùng template và commit. */
export const originalObjectKey = (templateId: string, sha: string, file: string) => `templates/${templateId}/${sha}/${file}`;

async function mapLimit<T>(items: T[], limit: number, fn: (item: T) => Promise<void>): Promise<void> {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) await fn(items[i++]!);
  }));
}

@Injectable()
export class AnalyzeProcessor implements JobHandler {
  readonly type = 'analyze' as const;

  constructor(
    private readonly runner: JobRunner,
    private readonly events: EventPublisher,
    @Inject(DB) private readonly db: Db,
    @Inject(TEMPLATE_SOURCE) private readonly sources: TemplateSource,
    @Optional() @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage | null,
  ) {}

  /**
   * Nhận diện asset của template (docs/architecture/asset-detection.md): chỉ ĐỌC file source, không chạy script của template.
   * Ghi `projects.analysis` theo `projectAnalysisSchema`; ảnh gốc được sao lên object storage để editor xem qua presigned URL.
   * Không có source (chưa có clone thật, chưa cấu hình TEMPLATE_SOURCE_ROOT) -> `source_unavailable`, project vẫn READY.
   */
  async handle(job: Job): Promise<void> {
    await this.runner.run(
      'analyze',
      job,
      async ({ payload, progress, log }) => {
        const ctx = { correlationId: payload.correlationId, projectId: payload.projectId, jobId: payload.jobId };
        const project = await this.db.project.findUnique({ where: { id: payload.projectId }, include: { template: true } });
        if (!project) throw new NonRetryableJobError('PROJECT_NOT_FOUND', 'Project không tồn tại');
        const { adapterKey } = project.template;
        const sha = payload.sourceCommitSha;
        await progress(10);

        const base = { sourceCommitSha: sha, adapterKey, analyzedAt: new Date().toISOString() };
        let report: ProjectAnalysis;
        const source = await this.sources.resolve({ adapterKey, sourceCommitSha: sha });
        if (!source) {
          report = { ...base, status: 'source_unavailable', warnings: ['Chưa có workspace source để phân tích (clone thật thuộc Phase 7; dev: đặt TEMPLATE_SOURCE_ROOT).'], assetMap: null };
        } else {
          const det = await detectStatic(source.dir);
          await progress(40);

          const uploaded = new Set<string>();
          const warnings = [...source.warnings];
          if (this.storage) {
            const storage = this.storage;
            const files = det.assets.filter((a) => a.origin === 'template' || a.origin === 'effect');
            let done = 0;
            await mapLimit(files, UPLOAD_CONCURRENCY, async (a: DetectedAsset) => {
              const key = originalObjectKey(project.templateId, sha, a.file);
              // Cùng template + commit thì file giống nhau: đã có thì bỏ qua (retry, project khác cùng template).
              if (!(await storage.head(key))) {
                await storage.put({ key, body: await readFile(join(source.dir, 'public', a.file)), contentType: a.mime });
              }
              uploaded.add(a.file);
              if (++done % 20 === 0) await progress(40 + Math.round((done / files.length) * 50));
            });
          } else {
            warnings.push('Worker chưa cấu hình object storage: slot không có ảnh gốc để xem.');
          }
          const assetMap = toAssetMap(det, (a) => (uploaded.has(a.file) ? originalObjectKey(project.templateId, sha, a.file) : null));
          report = { ...base, status: 'analyzed', warnings, assetMap };
          log.info({ slots: assetMap.slots.length, uploaded: uploaded.size }, 'đã nhận diện asset');
        }

        const analysis = projectAnalysisSchema.parse(report); // hợp đồng với API: sai thì job lỗi, không ghi rác
        await this.db.project.updateMany({ where: { id: project.id, status: 'ANALYZING' }, data: { analysis: analysis as unknown as Prisma.InputJsonValue, status: 'READY' } });
        await this.events.publish('project.analysis.completed', ctx, { status: analysis.status, slots: analysis.assetMap?.slots.length ?? 0 });
      },
      async (payload) => {
        await this.db.project.updateMany({ where: { id: payload.projectId, status: 'ANALYZING' }, data: { status: 'FAILED' } });
      },
    );
  }
}
