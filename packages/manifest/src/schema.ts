import { z } from 'zod';

export const CURRENT_SCHEMA_VERSION = 1;

/** Giới hạn cứng (KIEN_TRUC 7.1: schema đầy đủ có giới hạn kích thước, MIME allowlist, CSS policy). */
export const LIMITS = {
  maxAssets: 500,
  maxContentKeys: 2000,
  maxContentValueLength: 20_000,
  maxCustomCssBytes: 64 * 1024,
  maxMetadataPages: 200,
  maxKeyLength: 120,
} as const;

export const ALLOWED_ASSET_MIME = [
  'image/webp',
  'image/png',
  'image/jpeg',
  'image/gif',
  'image/avif',
  'image/svg+xml',
  'video/mp4',
  'video/webm',
] as const;

/** Khoá slot/content theo semantic key: `home.title`, không phụ thuộc vị trí file. */
export const semanticKey = z
  .string()
  .max(LIMITS.maxKeyLength)
  .regex(/^[a-z][a-zA-Z0-9_-]*(\.[a-zA-Z0-9_-]+)*$/, 'Khoá phải dạng `page.slot`, chỉ gồm chữ, số, `_`, `-`, `.`');

/** Object key do server sinh; chặn path traversal, đường dẫn tuyệt đối, scheme URL. */
export const objectKey = z
  .string()
  .min(1)
  .max(512)
  .refine((k) => !k.startsWith('/') && !k.includes('..') && !k.includes('\\') && !/^[a-z][a-z0-9+.-]*:/i.test(k), 'objectKey không hợp lệ')
  .refine((k) => /^[A-Za-z0-9._\-/]+$/.test(k), 'objectKey chứa ký tự không cho phép');

/** Id nhóm slot: detector `sg-...`, người dùng gộp `mg-...`. */
export const slotGroupId = z.string().regex(/^[a-z][a-z0-9-]{0,63}$/, 'Id nhóm chỉ gồm chữ thường, số, `-`');

/**
 * Nhóm slot đã gộp của project (docs/architecture/asset-detection.md mục 8). Optional: manifest cũ không có.
 * Thay ảnh một slot trong nhóm thì API áp cho mọi thành viên. Cùng dạng `projectSlotGroupsSchema` của `@wp/contracts`.
 */
export const slotGroupsSchema = z.object({
  /** Nhóm người dùng gộp. Một slot chỉ thuộc tối đa một nhóm. */
  merged: z.array(z.object({ id: slotGroupId, slotKeys: z.array(semanticKey).min(2).max(200) })).max(200).default([]),
  /** Id nhóm trùng hệt của detector mà người dùng đã tách/sửa: không còn tự gộp. */
  dismissedIdentical: z.array(slotGroupId).max(500).default([]),
});

const hexColor = z.string().regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/, 'Màu phải dạng #RGB, #RRGGBB hoặc #RRGGBBAA');

export const manifestV1Schema = z.object({
  schemaVersion: z.literal(1),
  projectId: z.string().min(1),
  source: z.object({
    repositoryId: z.string().min(1),
    /** Commit SHA bất biến, không phải tên branch. */
    commitSha: z.string().regex(/^[0-9a-f]{7,64}$/, 'commitSha phải là hex'),
  }),
  assets: z
    .record(
      semanticKey,
      z.object({
        objectKey,
        mimeType: z.enum(ALLOWED_ASSET_MIME),
      }),
    )
    .default({}),
  content: z
    .record(
      semanticKey,
      z.object({
        value: z.string().max(LIMITS.maxContentValueLength),
        /** Locale tuỳ chọn nếu template khai báo hỗ trợ. */
        locale: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/).optional(),
      }),
    )
    .default({}),
  theme: z
    .object({
      colors: z.record(z.string().regex(/^[a-z][a-zA-Z0-9-]*$/), hexColor).default({}),
      fontFamily: z.string().max(100).optional(),
    })
    .default({ colors: {} }),
  styles: z.object({ customCss: z.string().default('') }).default({ customCss: '' }),
  metadata: z
    .record(
      z.string().min(1).max(LIMITS.maxKeyLength),
      z.object({
        title: z.string().max(200).optional(),
        description: z.string().max(500).optional(),
        canonical: z.url().optional(),
        robots: z.string().max(100).optional(),
        ogImage: objectKey.optional(),
      }),
    )
    .default({}),
  slotGroups: slotGroupsSchema.optional(),
});

export type ManifestV1 = z.infer<typeof manifestV1Schema>;
/** Manifest hiện hành của hệ thống. */
export type ProjectManifest = ManifestV1;
