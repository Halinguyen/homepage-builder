import { z } from 'zod';

/** Id nội bộ (UUID). */
export const idSchema = z.uuid();

/** `sub` của VLIVE IAM: UUID dạng text, không có khoá ngoại. */
export const subjectIdSchema = z.string().min(1).max(64);

export const isoDateSchema = z.iso.datetime();

export const paginationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  cursor: z.string().max(512).optional(),
});
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export const pageSchema = <T extends z.ZodType>(item: T) =>
  z.object({ items: z.array(item), nextCursor: z.string().nullable() });
export type Page<T> = { items: T[]; nextCursor: string | null };

/** Dạng lỗi thống nhất của API. */
export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    requestId: z.string().optional(),
    details: z.unknown().optional(),
  }),
});
export type ApiErrorBody = z.infer<typeof apiErrorSchema>;

/** Mã lỗi nghiệp vụ ổn định cho frontend. */
export const ErrorCodes = {
  Unauthenticated: 'UNAUTHENTICATED',
  Forbidden: 'FORBIDDEN',
  Unavailable: 'UNAVAILABLE',
  NotFound: 'NOT_FOUND',
  Validation: 'VALIDATION_FAILED',
  VersionConflict: 'VERSION_CONFLICT',
  ManifestInvalid: 'MANIFEST_INVALID',
  Conflict: 'CONFLICT',
  /** Project chưa có kết quả nhận diện asset (chưa clone/analyze xong, hoặc chưa có workspace source). */
  AnalysisNotReady: 'ANALYSIS_NOT_READY',
  /** Vượt hạn mức sinh ảnh AI trong ngày: `details` = `{ scope: 'user' | 'project', limit, used, resetAt }`. */
  QuotaExceeded: 'QUOTA_EXCEEDED',
  /** Provider AI từ chối vì chính sách nội dung (mã lỗi của generation/job, không retry). */
  ContentRejected: 'CONTENT_REJECTED',
  Internal: 'INTERNAL',
} as const;
