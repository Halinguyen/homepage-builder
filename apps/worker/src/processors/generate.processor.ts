import { Inject, Injectable, Optional } from '@nestjs/common';
import { ErrorCodes, generationParamsSchema, NonRetryableJobError } from '@wp/contracts';
import type { AiGeneration, Db, Job } from '@wp/db';
import { EXTENSION_BY_MIME, OBJECT_STORAGE, type ObjectStorage } from '@wp/storage';
import type { Logger } from 'pino';
import { z } from 'zod';
import { ENV, type Env } from '../config/env.js';
import { processImage, ImagePipelineError } from '../infrastructure/imagegen/pipeline.js';
import { buildPrompt } from '../infrastructure/imagegen/prompt.js';
import {
  IMAGE_GEN_PROVIDER,
  ProviderContentRejectedError,
  ProviderNoImageError,
  ProviderRateLimitedError,
  ProviderRequestError,
  type ImageGenProvider,
  type ImageGenResult,
} from '../infrastructure/imagegen/provider.js';
import { DB, EventPublisher, LOGGER } from '../infrastructure/platform.js';
import { JobRunner, type JobHandler } from '../job-runner.js';

/** Bản thô từ provider, ghi NGAY sau khi provider trả về: retry vì lỗi storage/DB không gọi (và trả tiền) provider lần nữa. */
export const rawPrefix = (generationId: string) => `ai-tmp/${generationId}/`;
const rawMetaSchema = z.object({ model: z.string(), count: z.number().int().min(1), mimeTypes: z.array(z.string()), usageUnits: z.number().nullable() });
type RawMeta = z.infer<typeof rawMetaSchema>;

/** Lỗi provider -> lỗi job: chỉ 429/5xx/timeout/mạng được retry (JobRunner); còn lại FAILED ngay, không tốn tiền lặp. */
export function toJobError(e: unknown): Error {
  if (e instanceof ProviderContentRejectedError) return new NonRetryableJobError(ErrorCodes.ContentRejected, e.message);
  if (e instanceof ProviderRequestError) return new NonRetryableJobError('PROVIDER_REJECTED', e.message);
  if (e instanceof ProviderNoImageError) return new NonRetryableJobError('PROVIDER_NO_IMAGE', e.message);
  if (e instanceof ImagePipelineError) return new NonRetryableJobError('INVALID_IMAGE', e.message);
  if (e instanceof ProviderRateLimitedError) return new Error(`PROVIDER_RATE_LIMITED: ${e.message}`);
  return e instanceof Error ? e : new Error(String(e));
}

/** Các bước của `generate` (ai-image-generation.md mục 5). Payload chỉ có id: mọi tham số đọc từ `ai_generations`. */
@Injectable()
export class GenerateProcessor implements JobHandler {
  readonly type = 'generate' as const;

  constructor(
    private readonly runner: JobRunner,
    private readonly events: EventPublisher,
    @Inject(DB) private readonly db: Db,
    @Inject(LOGGER) private readonly log: Logger,
    @Inject(ENV) private readonly env: Env,
    @Inject(IMAGE_GEN_PROVIDER) private readonly provider: ImageGenProvider,
    @Optional() @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage | null,
  ) {}

  async handle(job: Job): Promise<void> {
    await this.runner.run(
      'generate',
      job,
      async ({ payload, progress, log }) => {
        const ctx = { correlationId: payload.correlationId, projectId: payload.projectId, jobId: payload.jobId };
        const gen = await this.db.aiGeneration.findFirst({ where: { id: payload.generationId, projectId: payload.projectId } });
        if (!gen) throw new NonRetryableJobError('GENERATION_NOT_FOUND', 'Generation không tồn tại');
        if (gen.status === 'SUCCEEDED' || gen.status === 'FAILED') return; // đã xong ở lần chạy trước
        const storage = this.storage;
        if (!storage) throw new NonRetryableJobError('STORAGE_NOT_CONFIGURED', 'Worker chưa cấu hình object storage');
        const params = generationParamsSchema.safeParse(gen.params);
        if (!params.success) throw new NonRetryableJobError('INVALID_PARAMS', 'Tham số generation không hợp lệ');
        const p = params.data;

        const finalPrompt = buildPrompt({ userPrompt: gen.prompt, preset: p.preset, width: p.width, height: p.height, transparent: p.transparent, colors: p.colors });
        await this.db.aiGeneration.updateMany({
          where: { id: gen.id, status: { in: ['QUEUED', 'RUNNING'] } },
          data: { status: 'RUNNING', provider: this.provider.key, finalPrompt },
        });
        await progress(5);

        // 1. Bản thô: dùng lại nếu lần chạy trước đã có (idempotency), không thì gọi provider. Log KHÔNG mang prompt.
        let raw = await this.loadRaw(storage, gen.id);
        if (raw) log.info({ generationId: gen.id }, 'dùng lại bản thô của lần chạy trước, không gọi provider');
        else {
          const started = Date.now();
          let result: ImageGenResult;
          try {
            result = await this.provider.generate(
              { prompt: finalPrompt, width: p.width, height: p.height, count: gen.count, transparentBackground: p.transparent, requestId: gen.id },
              AbortSignal.timeout(this.env.AI_IMAGE_TIMEOUT_MS * Math.max(1, gen.count) + 5_000),
            );
          } catch (e) {
            log.warn({ generationId: gen.id, provider: this.provider.key, ms: Date.now() - started, err: (e as Error).message }, 'provider lỗi');
            throw toJobError(e);
          }
          if (result.images.length === 0) throw toJobError(new ProviderNoImageError());
          log.info({ generationId: gen.id, provider: this.provider.key, model: result.model, images: result.images.length, ms: Date.now() - started }, 'provider trả ảnh');
          raw = await this.saveRaw(storage, gen.id, result);
        }
        await this.db.aiGeneration.update({ where: { id: gen.id }, data: { model: raw.meta.model, usageUnits: raw.meta.usageUnits ?? null } });
        await progress(60);

        // 2. Lần chạy trước có thể đã tạo một phần asset: xoá đi rồi tạo lại đủ (chưa ai thấy vì generation chưa SUCCEEDED).
        await this.removeAssets(storage, gen.id);

        // 3. Hậu xử lý + lưu asset READY.
        const warnings = new Set<string>();
        const assetIds: string[] = [];
        for (const [i, bytes] of raw.images.entries()) {
          let out;
          try {
            out = await processImage(bytes, { width: p.width, height: p.height, outputMime: p.outputMime, transparent: p.transparent, maxBytes: this.env.ASSET_MAX_BYTES });
          } catch (e) {
            throw toJobError(e);
          }
          out.warnings.forEach((w) => warnings.add(w));
          const assetId = crypto.randomUUID();
          const ext = EXTENSION_BY_MIME[out.mimeType] ?? 'bin';
          const objectKey = `projects/${gen.projectId}/assets/${assetId}.${ext}`;
          await storage.put({ key: objectKey, body: out.bytes, contentType: out.mimeType });
          await this.db.asset.create({
            data: {
              id: assetId,
              projectId: gen.projectId,
              assetKey: gen.assetKey,
              objectKey,
              originalFilename: `ai-${gen.assetKey}-${i + 1}.${ext}`.slice(0, 255),
              mimeType: out.mimeType,
              sizeBytes: BigInt(out.bytes.byteLength),
              status: 'READY',
              source: 'ai',
              generationId: gen.id,
            },
          });
          assetIds.push(assetId);
          await progress(60 + Math.round(((i + 1) / raw.images.length) * 35));
        }

        // 4. Xong: trạng thái + audit cùng giao dịch, rồi báo client và dọn bản thô.
        await this.db.$transaction([
          this.db.aiGeneration.update({ where: { id: gen.id }, data: { status: 'SUCCEEDED', warnings: [...warnings], finishedAt: new Date(), errorCode: null, errorMessage: null } }),
          this.db.auditLog.create({
            data: {
              actorId: gen.requestedBy,
              projectId: gen.projectId,
              action: 'asset.generated',
              resourceType: 'ai_generation',
              resourceId: gen.id,
              changes: { assetKey: gen.assetKey, assetIds, provider: this.provider.key, model: raw.meta.model, count: assetIds.length },
            },
          }),
        ]);
        await this.events.publish('asset.generation.completed', ctx, { generationId: gen.id, assetKey: gen.assetKey, assetIds });
        await this.removeRaw(storage, gen.id, raw.meta.count);
      },
      async (payload, error) => {
        const code = error instanceof NonRetryableJobError ? error.code : 'JOB_ERROR';
        await this.db.aiGeneration.updateMany({
          where: { id: payload.generationId, status: { in: ['QUEUED', 'RUNNING'] } },
          data: { status: 'FAILED', errorCode: code, errorMessage: error.message.slice(0, 1000), finishedAt: new Date() },
        });
        if (this.storage) {
          const meta = await this.readMeta(this.storage, payload.generationId).catch(() => null);
          await this.removeAssets(this.storage, payload.generationId).catch(() => undefined);
          await this.removeRaw(this.storage, payload.generationId, meta?.count ?? 4).catch(() => undefined);
        }
        await this.events.publish('asset.generation.failed', { correlationId: payload.correlationId, projectId: payload.projectId, jobId: payload.jobId }, { generationId: payload.generationId, errorCode: code });
      },
    );
  }

  /**
   * Xoá ảnh ứng viên `source='ai'` không được manifest nào của project tham chiếu sau AI_IMAGE_RETENTION_DAYS ngày
   * (mặc định tạm 7). `JobPoller` gọi định kỳ; idempotent, nhiều worker cùng quét không sao.
   */
  async sweepCandidates(): Promise<number> {
    if (!this.storage) return 0;
    const rows = await this.db.$queryRaw<{ id: string; object_key: string }[]>`
      SELECT a.id::text AS id, a.object_key FROM assets a
      WHERE a.source = 'ai' AND a.created_at < now() - make_interval(days => ${this.env.AI_IMAGE_RETENTION_DAYS})
        AND NOT EXISTS (
          SELECT 1 FROM project_manifests m WHERE m.project_id = a.project_id AND strpos(m.manifest_json::text, a.object_key) > 0
        )
      LIMIT 200`;
    for (const r of rows) {
      await this.storage.delete(r.object_key).catch((e: Error) => this.log.warn({ assetId: r.id, err: e.message }, 'xoá object ảnh AI lỗi'));
      await this.db.asset.deleteMany({ where: { id: r.id, source: 'ai' } });
    }
    if (rows.length > 0) this.log.info({ count: rows.length }, 'đã xoá ảnh AI ứng viên không được chọn');
    return rows.length;
  }

  private async readMeta(storage: ObjectStorage, generationId: string): Promise<RawMeta | null> {
    const bytes = await storage.get(`${rawPrefix(generationId)}meta.json`);
    if (!bytes) return null;
    const parsed = rawMetaSchema.safeParse(JSON.parse(new TextDecoder().decode(bytes)));
    return parsed.success ? parsed.data : null;
  }

  private async loadRaw(storage: ObjectStorage, generationId: string): Promise<{ meta: RawMeta; images: Uint8Array[] } | null> {
    const meta = await this.readMeta(storage, generationId);
    if (!meta) return null;
    const images: Uint8Array[] = [];
    for (let i = 0; i < meta.count; i++) {
      const b = await storage.get(`${rawPrefix(generationId)}${i}.bin`);
      if (!b) return null; // thiếu một phần: coi như chưa có, gọi lại provider
      images.push(b);
    }
    return { meta, images };
  }

  /** Ghi ảnh trước, `meta.json` sau cùng: có meta nghĩa là đủ ảnh. */
  private async saveRaw(storage: ObjectStorage, generationId: string, r: ImageGenResult): Promise<{ meta: RawMeta; images: Uint8Array[] }> {
    const images = r.images.map((x) => x.bytes);
    for (const [i, img] of r.images.entries()) {
      await storage.put({ key: `${rawPrefix(generationId)}${i}.bin`, body: img.bytes, contentType: 'application/octet-stream' });
    }
    const meta: RawMeta = { model: r.model, count: images.length, mimeTypes: r.images.map((x) => x.mimeType), usageUnits: r.usage?.units ?? null };
    await storage.put({ key: `${rawPrefix(generationId)}meta.json`, body: new TextEncoder().encode(JSON.stringify(meta)), contentType: 'application/json' });
    return { meta, images };
  }

  private async removeRaw(storage: ObjectStorage, generationId: string, count: number): Promise<void> {
    await storage.delete(`${rawPrefix(generationId)}meta.json`);
    for (let i = 0; i < count; i++) await storage.delete(`${rawPrefix(generationId)}${i}.bin`);
  }

  private async removeAssets(storage: ObjectStorage, generationId: AiGeneration['id']): Promise<void> {
    const old = await this.db.asset.findMany({ where: { generationId, source: 'ai' }, select: { id: true, objectKey: true } });
    for (const a of old) await storage.delete(a.objectKey).catch(() => undefined);
    if (old.length) await this.db.asset.deleteMany({ where: { id: { in: old.map((a) => a.id) } } });
  }
}

