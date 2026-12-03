import { z } from 'zod';

/** Toàn bộ khác biệt giữa các template `t0xx`: một file JSON cho mỗi template (ADR 0004). */
export const standardTemplateDefinitionSchema = z.object({
  /** Bằng tên thư mục template và `adapterKey` của template trong DB. */
  key: z.string().regex(/^t\d{3}-[a-z0-9-]+$/),
  generatedBy: z.object({ detector: z.string(), detectorVersion: z.string() }),
  framework: z.literal('next'),
  buildCommand: z.array(z.string()).min(1),
  startCommand: z.array(z.string()).min(1),
  requiredEnv: z.array(z.string()),
  /** File CSS chứa `@theme`; khối tuỳ biến (màu, custom CSS) được thêm vào cuối file này. */
  themeCssFile: z.string().regex(/^src\/[\w./-]+\.css$/),
  themeTokens: z.array(z.string().regex(/^[a-z][a-zA-Z0-9-]*$/)),
  slots: z.record(
    z.string(),
    z.object({
      /** Đường dẫn trong `public/`, dùng `/`, không có `..`. */
      file: z.string().regex(/^(?!.*\.\.)[\w./@-]+$/),
      acceptedMime: z.array(z.string()).min(1),
      /** Tên hiển thị của slot do detector >= 0.4.0 sinh (`hero 01 - Nền hero`); định nghĩa sinh bằng detector cũ không có. */
      label: z.string().optional(),
      description: z.string(),
    }),
  ),
});

export type StandardTemplateDefinition = z.infer<typeof standardTemplateDefinitionSchema>;

/** `definitions/` nằm ở gốc package (cạnh `src/` và `dist/`), không phụ thuộc tsc có copy JSON hay không. */
export const DEFINITIONS_DIR = new URL('../definitions/', import.meta.url);
