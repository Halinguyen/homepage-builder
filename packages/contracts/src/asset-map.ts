import { z } from 'zod';
import { isoDateSchema } from './common.js';

/**
 * Kết quả nhận diện asset của một template tại một commit (do job `analyze` ghi vào `projects.analysis.assetMap`).
 * Đây là hợp đồng giữa worker (ghi) và API (đọc, dựng `/slots`); FE không đọc trực tiếp — FE dùng `projectSlotsResponseSchema`.
 * Đổi cấu trúc thì tăng `version` và giữ API đọc được bản cũ.
 */

export const slotKindSchema = z.enum(['image', 'icon', 'video']);
export type SlotKind = z.infer<typeof slotKindSchema>;

export const slotVariantSchema = z.enum(['all', 'pc', 'mb']);
export type SlotVariant = z.infer<typeof slotVariantSchema>;

/** Nơi slot nằm: trong một section của trang, ở khung layout (header, menu...), hay dùng chung nhiều section. */
export const slotBucketSchema = z.enum(['section', 'layout', 'shared', 'effect']);
export type SlotBucket = z.infer<typeof slotBucketSchema>;

export const detectionMethodSchema = z.enum(['folder', 'folder+reference', 'reference', 'dom', 'vertical', 'none']);

const hexColor = z.string().regex(/^#[0-9a-f]{6}([0-9a-f]{2})?$/);

/**
 * Giá trị `role` đặc biệt: ảnh dự phòng hiện khi API (Hub CMS, ranking) trả rỗng/lỗi — tên `*-default`, hằng `FALLBACK_*`
 * hoặc thuộc tính `data-api-fallback`. Vẫn là slot sửa được; editor gắn nhãn "Ảnh dự phòng".
 * Nội dung render từ API (`data-api-source`) không bao giờ là slot. Xem docs/architecture/live-edit.md mục "Dữ liệu từ API".
 */
export const SLOT_ROLE_FALLBACK = 'fallback';
export const isFallbackSlot = (slot: { role?: string | null }): boolean => slot.role === SLOT_ROLE_FALLBACK;

/**
 * Tên hiển thị của slot: `{tên section} {số 2 chữ số} - {tên asset}` (ví dụ `announcement 03 - Nút Android`), do detector sinh
 * (docs/architecture/asset-detection.md mục 7). Phần tên asset tối đa `SLOT_NAME_ASSET_MAX_CHARS` ký tự, đếm bằng `slotNameLength`.
 */
export const SLOT_NAME_ASSET_MAX_CHARS = 20;
/** Số ký tự sau khi chuẩn hoá NFC (chữ có dấu tiếng Việt tính là một ký tự). */
export const slotNameLength = (s: string): number => Array.from(s.normalize('NFC')).length;
/** Tên hiển thị của slot; asset map cũ (detector < 0.4.0) chưa có `name` thì dùng key. */
export const slotNameOf = (slot: { key: string; name?: string | null }): string => slot.name || slot.key;

export const assetMapSlotSchema = z.object({
  /** Khoá slot (semantic key của manifest). */
  key: z.string().min(1).max(200),
  /** Tên hiển thị (`hero 01 - Nền hero`). Optional khi đọc: asset map do detector < 0.4.0 ghi chưa có. */
  name: z.string().min(1).max(200).optional(),
  /** Đường dẫn trong `public/` của template. */
  file: z.string().min(1).max(500),
  kind: slotKindSchema,
  /** Tiền tố vai trò theo STANDARD 7 (`bg`, `btn`, `art`...), hoặc `SLOT_ROLE_FALLBACK` cho ảnh dự phòng của dữ liệu API. */
  role: z.string().nullable(),
  variant: slotVariantSchema,
  mimeType: z.string(),
  bytes: z.number().int().min(0),
  width: z.number().int().positive().nullable(),
  height: z.number().int().positive().nullable(),
  bucket: slotBucketSchema,
  page: z.string().nullable(),
  section: z.string().nullable(),
  block: z.string().nullable(),
  group: z.string().nullable(),
  /** Section dùng slot (với slot dùng chung). */
  usedInSections: z.array(z.string()),
  acceptedMime: z.array(z.string()).min(1),
  aiGeneratable: z.boolean(),
  detection: z.object({ method: detectionMethodSchema, confidence: z.number().min(0).max(1) }),
  /** Bản sao ảnh gốc trên object storage; null khi worker chưa tải lên (thiếu cấu hình storage). */
  originalObjectKey: z.string().nullable(),
});
export type AssetMapSlot = z.infer<typeof assetMapSlotSchema>;

/**
 * Gom asset giống nhau (docs/architecture/asset-detection.md mục 8): cùng `kind`, cùng role, bản PC/`all` và MB gom chung,
 * cùng nội dung ảnh (detector 0.7.0: SHA-256 trùng, hoặc pHash gần + khớp sau căn chỉnh) VÀ chênh kích thước không quá ngưỡng này
 * ở CẢ chiều rộng lẫn chiều cao; mọi cặp trong nhóm đều thoả (không bắc cầu). Kích thước gần nhau một mình không đủ.
 */
export const SIMILAR_SIZE_TOLERANCE_PX = 50;

/** Id nhóm slot: detector sinh `sg-<hash>`, nhóm người dùng gộp `mg-<hash>`. */
export const slotGroupIdSchema = z.string().regex(/^[a-z][a-z0-9-]{0,63}$/);

/** Nhóm asset giống nhau do detector tìm ra. `identical` = cùng nội dung file (mặc định đã gộp); không thì chỉ là gợi ý. */
export const similarSlotGroupSchema = z.object({
  /** Ổn định giữa các lần chạy với cùng thành viên (hash của danh sách khoá). */
  id: slotGroupIdSchema,
  /** Khoá thành viên, thứ tự theo tên hiển thị; thành viên đầu đặt tên cho nhóm. */
  slotKeys: z.array(z.string().min(1).max(200)).min(2),
  identical: z.boolean(),
  /** Chênh lệch lớn nhất giữa hai thành viên bất kỳ (px). */
  maxDelta: z.object({ w: z.number().int().min(0), h: z.number().int().min(0) }),
});
export type SimilarSlotGroup = z.infer<typeof similarSlotGroupSchema>;

export const assetMapSchema = z.object({
  version: z.literal(1),
  detector: z.object({ name: z.string(), version: z.string() }),
  /** Section theo thứ tự hiển thị trên từng trang. */
  sections: z.array(z.object({ page: z.string(), name: z.string(), order: z.number().int() })),
  slots: z.array(assetMapSlotSchema),
  /** Nhóm asset giống nhau (detector >= 0.5.0). Optional khi đọc: asset map cũ chưa có. */
  similarGroups: z.array(similarSlotGroupSchema).optional(),
  colors: z.object({
    tokens: z.array(z.object({ token: z.string(), value: hexColor })),
    bySection: z.record(z.string(), z.array(hexColor)),
  }),
  warnings: z.array(z.string()),
});
export type AssetMap = z.infer<typeof assetMapSchema>;

/** Nội dung `projects.analysis`. `assetMap` null khi chưa nhận diện được (chưa có workspace source). */
export const projectAnalysisSchema = z.object({
  status: z.enum(['analyzed', 'not_implemented', 'source_unavailable']),
  sourceCommitSha: z.string(),
  adapterKey: z.string(),
  analyzedAt: isoDateSchema,
  warnings: z.array(z.string()).default([]),
  assetMap: assetMapSchema.nullable().default(null),
});
export type ProjectAnalysis = z.infer<typeof projectAnalysisSchema>;

// ---------- GET /api/v1/projects/:id/slots ----------

export const slotsQuerySchema = z.object({
  page: z.string().regex(/^[a-z][a-z0-9-]{0,40}$/).optional(),
  /** Danh sách cách nhau bởi dấu phẩy: `image,icon`. */
  kind: z
    .string()
    .transform((v, ctx) => {
      if (!v) return undefined;
      const parts = v.split(',').map((s) => s.trim()).filter(Boolean);
      const parsed = z.array(slotKindSchema).safeParse(parts);
      if (!parsed.success) {
        ctx.addIssue({ code: 'custom', message: 'kind chỉ gồm image, icon, video' });
        return z.NEVER;
      }
      return parsed.data;
    })
    .optional(),
});
export type SlotsQuery = z.infer<typeof slotsQuerySchema>;

const imageRefSchema = z.object({ url: z.string(), mimeType: z.string() });

/** Nhóm đã gộp mà slot thuộc về (thay ảnh một slot = thay cả nhóm). */
export const slotMergedGroupRefSchema = z.object({
  id: z.string(),
  /** `{tên thành viên đầu} (×N)`. */
  name: z.string(),
  size: z.number().int().min(2),
  slotKeys: z.array(z.string()),
  /** Giao `acceptedMime` của mọi thành viên: ảnh thay cho nhóm phải thuộc danh sách này. */
  acceptedMime: z.array(z.string()),
});
export type SlotMergedGroupRef = z.infer<typeof slotMergedGroupRefSchema>;

export const slotViewSchema = z.object({
  key: z.string(),
  /** Tên hiển thị cho người dùng (`announcement 03 - Nút Android`); asset map cũ chưa có tên thì bằng `key`. */
  name: z.string(),
  /** Đường dẫn trong `public/` của template (bản gốc); dùng để khớp phần tử trên trang khi sửa trực tiếp. */
  file: z.string(),
  kind: slotKindSchema,
  /** Như `assetMapSlotSchema.role`; `'fallback'` = ảnh dự phòng khi API trống/lỗi (`isFallbackSlot`). */
  role: z.string().nullable(),
  variant: slotVariantSchema,
  /** Khoá của bản còn lại (pc <-> mb) nếu có. */
  pairKey: z.string().nullable(),
  width: z.number().int().nullable(),
  height: z.number().int().nullable(),
  acceptedMime: z.array(z.string()),
  aiGeneratable: z.boolean(),
  /** Ảnh gốc của template; `url` là presigned GET, hết hạn sau `urlsExpireAt`. Null khi chưa tải lên storage. */
  original: imageRefSchema.extend({ file: z.string() }).nullable(),
  /** Giá trị đang dùng trong manifest hiện tại; null = dùng ảnh gốc. */
  current: imageRefSchema.extend({ assetId: z.string().nullable(), objectKey: z.string() }).nullable(),
  usedInSections: z.array(z.string()),
  detection: z.object({ method: detectionMethodSchema, confidence: z.number() }),
  /** Nhóm đã gộp chứa slot này; null = không thuộc nhóm nào. */
  mergedGroup: slotMergedGroupRefSchema.nullable().default(null),
});
export type SlotView = z.infer<typeof slotViewSchema>;

export const slotGroupViewSchema = z.object({ group: z.string().nullable(), slots: z.array(slotViewSchema) });
export type SlotGroupView = z.infer<typeof slotGroupViewSchema>;

const sizeDeltaSchema = z.object({ w: z.number().int().min(0), h: z.number().int().min(0) });

export const suggestedSlotGroupViewSchema = z.object({
  /** Id nhóm của detector (`sg-...`); gửi kèm khi gộp để ghi audit. */
  id: z.string(),
  name: z.string(),
  slotKeys: z.array(z.string()),
  maxDelta: sizeDeltaSchema,
});
export type SuggestedSlotGroupView = z.infer<typeof suggestedSlotGroupViewSchema>;

export const mergedSlotGroupViewSchema = slotMergedGroupRefSchema.extend({
  /** `identical`: nhóm trùng hệt nội dung do detector gộp sẵn; `user`: người dùng gộp. */
  source: z.enum(['identical', 'user']),
  /** Chênh lệch kích thước lớn nhất; null khi có thành viên thiếu kích thước. */
  maxDelta: sizeDeltaSchema.nullable(),
  /** Mọi thành viên đang cùng một ảnh (cùng ghi đè, hoặc cùng dùng ảnh gốc). */
  sameImage: z.boolean(),
});
export type MergedSlotGroupView = z.infer<typeof mergedSlotGroupViewSchema>;

export const projectSlotsResponseSchema = z.object({
  projectId: z.string(),
  sourceCommitSha: z.string(),
  /** 0 khi project chưa có manifest. */
  manifestVersion: z.number().int().min(0),
  analyzedAt: isoDateSchema,
  urlsExpireAt: isoDateSchema,
  theme: z.object({
    tokens: z.array(z.object({ token: z.string(), default: z.string(), current: z.string() })),
  }),
  pages: z.array(
    z.object({
      page: z.string(),
      sections: z.array(
        z.object({
          name: z.string(),
          order: z.number().int(),
          colors: z.array(z.string()),
          groups: z.array(slotGroupViewSchema),
        }),
      ),
    }),
  ),
  layout: z.array(z.object({ block: z.string(), slots: z.array(slotViewSchema) })),
  shared: z.array(slotViewSchema),
  effects: z.array(slotViewSchema),
  counts: z.object({ total: z.number().int(), overridden: z.number().int() }),
  /** Nhóm đã gộp: người dùng gộp, hoặc nhóm trùng hệt (`identical`) chưa bị tách. Tính trên mọi slot, không theo bộ lọc. */
  mergedGroups: z.array(mergedSlotGroupViewSchema).default([]),
  /** Gợi ý gộp: nhóm giống kích thước chưa gộp và không chồng với nhóm đã gộp. */
  suggestedGroups: z.array(suggestedSlotGroupViewSchema).default([]),
  warnings: z.array(z.string()),
});
export type ProjectSlotsResponse = z.infer<typeof projectSlotsResponseSchema>;

/**
 * Slot nhận diện được của project (`projects.analysis.assetMap`) dưới dạng luật nhận file, cùng dạng `assetSlots` của adapter.
 * API dùng để chấp nhận upload/manifest cho slot do detector tìm ra (template theo STANDARD.md không khai báo tay từng slot).
 * `analysis` không hợp lệ hoặc chưa có assetMap -> rỗng.
 */
export function detectedAssetSlots(analysis: unknown): Record<string, { acceptedMime: string[] }> {
  const parsed = projectAnalysisSchema.safeParse(analysis);
  if (!parsed.success || !parsed.data.assetMap) return {};
  return Object.fromEntries(parsed.data.assetMap.slots.map((s) => [s.key, { acceptedMime: s.acceptedMime }]));
}

// ---------- Nhóm slot đã gộp của project (POST/DELETE /api/v1/projects/:id/slot-groups) ----------

/**
 * Nhóm đã gộp lưu trong manifest (`manifest.slotGroups`, optional): nhóm người dùng gộp và id nhóm trùng hệt của detector
 * mà người dùng đã tách/sửa (không còn tự gộp). Cùng dạng với schema trong `@wp/manifest`.
 */
export const projectSlotGroupsSchema = z.object({
  merged: z.array(z.object({ id: slotGroupIdSchema, slotKeys: z.array(z.string().min(1).max(200)).min(2).max(200) })).max(200).default([]),
  dismissedIdentical: z.array(slotGroupIdSchema).max(500).default([]),
});
export type ProjectSlotGroups = z.infer<typeof projectSlotGroupsSchema>;

export const mergeSlotGroupSchema = z.object({
  slotKeys: z.array(z.string().min(1).max(200)).min(2).max(200),
  /** Id gợi ý của detector nếu gộp từ gợi ý (chỉ để ghi audit). */
  suggestionId: slotGroupIdSchema.optional(),
});
export type MergeSlotGroupInput = z.infer<typeof mergeSlotGroupSchema>;

export const slotGroupMutationResponseSchema = z.object({
  manifestVersion: z.number().int().min(1),
  /** Nhóm sau thao tác (gộp, bỏ một thành viên); null khi nhóm không còn (tách, hoặc còn dưới 2 thành viên). */
  groupId: z.string().nullable(),
});
export type SlotGroupMutationResponse = z.infer<typeof slotGroupMutationResponseSchema>;
