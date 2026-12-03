import { z } from 'zod';
import { idSchema, isoDateSchema } from './common.js';
import { asyncCommandResponseSchema } from './api.js';
import { jobStatusSchema } from './enums.js';

/**
 * Sinh ảnh bằng AI cho MỘT slot (docs/architecture/ai-image-generation.md). API chỉ kiểm tra + ghi `ai_generations` và job
 * `generate`; worker gọi provider, xử lý ảnh (sharp) rồi tạo asset READY `source='ai'`. Người dùng chọn ảnh mới `PUT /manifest`.
 */

export const aiPresetSchema = z.enum(['auto', 'background', 'character', 'illustration', 'icon']);
export type AiPreset = z.infer<typeof aiPresetSchema>;
/** Preset đã quyết định (không còn `auto`). */
export const aiResolvedPresetSchema = z.enum(['background', 'character', 'illustration', 'icon']);
export type AiResolvedPreset = z.infer<typeof aiResolvedPresetSchema>;

export const AI_GENERATION_MAX_COUNT = 4;

export const createGenerationRequestSchema = z.object({
  /** Slot phải có trong kết quả nhận diện (`analysis.assetMap`), có kích thước, và sinh được bằng AI (`aiGenerationBlockReason`). */
  assetKey: z.string().regex(/^[a-z][a-zA-Z0-9_.-]{0,100}$/),
  prompt: z.string().trim().min(3).max(1000),
  preset: aiPresetSchema.default('auto'),
  count: z.number().int().min(1).max(AI_GENERATION_MAX_COUNT).default(2),
  /** Client tự sinh: bấm hai lần hoặc mạng chập chờn thì không sinh/tính tiền hai lần. Trùng key mà nội dung khác -> 409. */
  idempotencyKey: z.uuid(),
});
export type CreateGenerationRequest = z.infer<typeof createGenerationRequestSchema>;
export type CreateGenerationInput = z.input<typeof createGenerationRequestSchema>;

/**
 * `ai_generations.params`: ảnh chụp tham số lúc tạo (API ghi, worker đọc). Worker không đọc lại slot từ asset map để kết quả
 * không đổi khi project được phân tích lại giữa chừng.
 */
export const generationParamsSchema = z.object({
  preset: aiResolvedPresetSchema,
  width: z.number().int().positive().max(8192),
  height: z.number().int().positive().max(8192),
  /** acceptedMime của slot (hoặc giao của nhóm đã gộp). */
  acceptedMime: z.array(z.string()),
  outputMime: z.string(),
  transparent: z.boolean(),
  originalMime: z.string(),
  section: z.string().nullable(),
  /** Màu chủ đạo của section (detector), tối đa 5. */
  colors: z.array(z.string()).max(5),
  /** Nhóm đã gộp chứa slot (nếu có) lúc tạo. */
  groupKeys: z.array(z.string()).nullable(),
});
export type GenerationParams = z.infer<typeof generationParamsSchema>;

/** QUEUED -> RUNNING -> SUCCEEDED | FAILED. Retry nằm ở job (`jobs`), generation vẫn RUNNING giữa các lần thử. */
export const generationStatusSchema = z.enum(['QUEUED', 'RUNNING', 'SUCCEEDED', 'FAILED']);
export type GenerationStatus = z.infer<typeof generationStatusSchema>;

/** Hạn mức theo ngày (UTC), đếm theo SỐ ẢNH yêu cầu (`count`) của generation chưa FAILED. */
export const generationQuotaSchema = z.object({
  userLimit: z.number().int().min(0),
  userUsed: z.number().int().min(0),
  projectLimit: z.number().int().min(0),
  projectUsed: z.number().int().min(0),
  /** Số ảnh còn được sinh hôm nay = min(user, project). */
  remaining: z.number().int().min(0),
  resetAt: isoDateSchema,
});
export type GenerationQuota = z.infer<typeof generationQuotaSchema>;

/** Ảnh ứng viên: asset READY `source='ai'`, đã đúng kích thước/định dạng slot. `url` là presigned GET. */
export const generationCandidateSchema = z.object({
  assetId: idSchema,
  objectKey: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number().int().min(0),
  url: z.string(),
});
export type GenerationCandidate = z.infer<typeof generationCandidateSchema>;

export const generationSchema = z.object({
  id: idSchema,
  projectId: idSchema,
  assetKey: z.string(),
  status: generationStatusSchema,
  prompt: z.string(),
  preset: aiResolvedPresetSchema,
  count: z.number().int(),
  width: z.number().int(),
  height: z.number().int(),
  /** MIME ảnh ra (theo acceptedMime của slot/nhóm). */
  outputMime: z.string(),
  provider: z.string(),
  model: z.string().nullable(),
  jobId: idSchema.nullable(),
  jobStatus: jobStatusSchema.nullable(),
  errorCode: z.string().nullable(),
  errorMessage: z.string().nullable(),
  /** Cảnh báo của bước xử lý ảnh (vd. slot cần nền trong suốt mà ảnh không có alpha). */
  warnings: z.array(z.string()),
  candidates: z.array(generationCandidateSchema),
  requestedBy: z.string(),
  createdAt: isoDateSchema,
  finishedAt: isoDateSchema.nullable(),
});
export type GenerationDto = z.infer<typeof generationSchema>;

export const generationsPageSchema = z.object({
  items: z.array(generationSchema),
  nextCursor: z.string().nullable(),
  quota: generationQuotaSchema,
  /** URL ứng viên hết hạn lúc này. */
  urlsExpireAt: isoDateSchema,
});
export type GenerationsPage = z.infer<typeof generationsPageSchema>;

export const generationsQuerySchema = z.object({
  assetKey: z.string().regex(/^[a-z][a-zA-Z0-9_.-]{0,100}$/).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  cursor: z.string().max(200).optional(),
});
export type GenerationsQuery = z.infer<typeof generationsQuerySchema>;

/** 202 của POST generations. Trùng idempotencyKey (cùng nội dung) trả lại đúng generation/job cũ, `reused: true`. */
export const createGenerationResponseSchema = asyncCommandResponseSchema.extend({
  generationId: idSchema,
  reused: z.boolean(),
  quota: generationQuotaSchema,
});
export type CreateGenerationResponse = z.infer<typeof createGenerationResponseSchema>;

// ---------- luật slot ----------

/** Vai trò có chữ: model vẽ chữ tiếng Việt có dấu không tin cậy, giữ luồng upload. */
export const AI_TEXT_ROLES: readonly string[] = ['title', 'text', 'btn'];

/** MIME worker encode được (không bao giờ SVG, GIF động, video). */
export const AI_OUTPUT_MIME: readonly string[] = ['image/webp', 'image/png', 'image/jpeg'];

type AiSlotLike = {
  key: string;
  file: string;
  kind: string;
  role: string | null;
  aiGeneratable: boolean;
  width: number | null;
  height: number | null;
};

const baseName = (file: string) => file.split('/').pop() ?? file;

/** Lý do slot KHÔNG sinh được bằng AI; null = sinh được. API kiểm, FE dùng để ẩn nút. */
export function aiGenerationBlockReason(slot: AiSlotLike): string | null {
  if (slot.kind === 'video') return 'Không sinh video';
  const name = baseName(slot.file).toLowerCase();
  if ((slot.role && AI_TEXT_ROLES.includes(slot.role)) || AI_TEXT_ROLES.some((r) => name.startsWith(`${r}-`))) {
    return 'Slot có chữ (title-, text-, btn-) không sinh bằng AI: hãy upload ảnh';
  }
  if (!slot.aiGeneratable) return 'Slot này không hỗ trợ sinh bằng AI';
  if (!slot.width || !slot.height) return 'Slot chưa có kích thước để sinh ảnh';
  return null;
}

/** Preset theo vai trò slot (ai-image-generation.md mục 5.2). */
export function presetForSlot(slot: { kind: string; role: string | null; section: string | null; file: string }): AiResolvedPreset {
  const name = baseName(slot.file).toLowerCase();
  if (slot.role === 'bg' || name.startsWith('bg-')) return 'background';
  if (slot.kind === 'icon' || slot.role === 'icon' || name.startsWith('icon-')) return 'icon';
  if (slot.role === 'art' || slot.role === 'character' || slot.section === 'characters') return 'character';
  return 'illustration';
}

/**
 * Định dạng ảnh ra: WebP nếu slot nhận; không thì PNG khi cần nền trong suốt; còn lại JPEG rồi PNG.
 * null = slot không nhận định dạng nào worker encode được.
 */
export function aiOutputMimeFor(acceptedMime: readonly string[], transparent: boolean): string | null {
  const order = transparent ? ['image/webp', 'image/png'] : ['image/webp', 'image/jpeg', 'image/png'];
  return order.find((m) => acceptedMime.includes(m)) ?? null;
}

/** Slot cần nền trong suốt: preset nhân vật/icon và ảnh gốc là PNG/WebP (có thể có alpha). */
export const aiNeedsTransparency = (preset: AiResolvedPreset, originalMime: string): boolean =>
  (preset === 'character' || preset === 'icon') && (originalMime === 'image/png' || originalMime === 'image/webp');

/** Gợi ý prompt mẫu theo preset (FE). */
export const AI_PROMPT_HINTS: Record<AiResolvedPreset, string> = {
  background: 'Ví dụ: núi tuyết lúc hoàng hôn, mây cuộn, phong cách tranh thuỷ mặc',
  character: 'Ví dụ: nữ kiếm khách áo trắng cầm kiếm, toàn thân, tư thế chiến đấu',
  illustration: 'Ví dụ: rương báu phát sáng giữa hang động, ánh sáng huyền ảo',
  icon: 'Ví dụ: biểu tượng thanh kiếm vàng, đơn giản',
};
