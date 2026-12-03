import { z } from 'zod';
import { idSchema, subjectIdSchema } from './common.js';

/** Mọi payload mang jobId (bản ghi `jobs`), correlationId và `requestedBy` = `sub` IAM. Không có secret. */
const base = z.object({
  jobId: idSchema,
  correlationId: z.string().min(8).max(64),
  requestedBy: subjectIdSchema,
  /** Propagate W3C trace context nếu có. */
  traceparent: z.string().optional(),
});

export const cloneJobPayloadSchema = base.extend({
  projectId: idSchema,
  /** Branch hoặc SHA cần resolve. */
  ref: z.string().optional(),
});
export type CloneJobPayload = z.infer<typeof cloneJobPayloadSchema>;

export const analyzeJobPayloadSchema = base.extend({ projectId: idSchema, sourceCommitSha: z.string() });
export type AnalyzeJobPayload = z.infer<typeof analyzeJobPayloadSchema>;

export const previewJobPayloadSchema = base.extend({
  projectId: idSchema,
  manifestVersion: z.number().int().min(1),
  sourceCommitSha: z.string(),
  previewSessionId: idSchema,
});
export type PreviewJobPayload = z.infer<typeof previewJobPayloadSchema>;

export const deployJobPayloadSchema = base.extend({
  projectId: idSchema,
  manifestVersion: z.number().int().min(1),
  sourceCommitSha: z.string(),
  deploymentId: idSchema,
});
export type DeployJobPayload = z.infer<typeof deployJobPayloadSchema>;

export const cleanupJobPayloadSchema = base.extend({ previewSessionId: idSchema.optional() });
export type CleanupJobPayload = z.infer<typeof cleanupJobPayloadSchema>;

/** Sinh ảnh AI: mọi tham số (prompt, slot, số biến thể) đọc lại từ bản ghi `ai_generations`, payload không mang prompt. */
export const generateJobPayloadSchema = base.extend({ projectId: idSchema, generationId: idSchema });
export type GenerateJobPayload = z.infer<typeof generateJobPayloadSchema>;

export interface JobPayloads {
  clone: CloneJobPayload;
  analyze: AnalyzeJobPayload;
  preview: PreviewJobPayload;
  deploy: DeployJobPayload;
  cleanup: CleanupJobPayload;
  generate: GenerateJobPayload;
}

export const jobPayloadSchemas = {
  clone: cloneJobPayloadSchema,
  analyze: analyzeJobPayloadSchema,
  preview: previewJobPayloadSchema,
  deploy: deployJobPayloadSchema,
  cleanup: cleanupJobPayloadSchema,
  generate: generateJobPayloadSchema,
} as const;

/**
 * Chính sách retry mặc định: có giới hạn, backoff mũ `backoffMs * 2^(lần thử - 1)` (KIEN_TRUC 11.3).
 * Hàng đợi là bảng `jobs` trong Postgres: `attempts` -> cột `max_attempts`, backoff -> cột `run_at`.
 */
export const DEFAULT_JOB_OPTIONS = {
  attempts: 3,
  backoffMs: 5_000,
} as const;

/** Lỗi không retry: validation, template không hỗ trợ. */
export class NonRetryableJobError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'NonRetryableJobError';
  }
}
