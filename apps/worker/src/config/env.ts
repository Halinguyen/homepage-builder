import { z } from 'zod';

/** Biến môi trường của worker. Worker không cần IAM hay secret của API; object storage chỉ để ghi bản sao ảnh gốc của template (tuỳ chọn). */
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, 'DATABASE_URL phải là postgresql://'),
  /** Số job chạy song song trong một tiến trình (mỗi vòng lặp nhận một job từ bảng `jobs`). */
  WORKER_CONCURRENCY: z.coerce.number().int().min(1).max(32).default(2),
  /** Hàng đợi là bảng `jobs` (Postgres): nghỉ bao lâu giữa hai lần hỏi khi không có job, ms. */
  JOB_POLL_MS: z.coerce.number().int().min(50).max(60_000).default(1000),
  /** Job RUNNING không heartbeat quá chừng này giây (worker chết) thì bị thu hồi: chạy lại hoặc FAILED. */
  JOB_LEASE_SECONDS: z.coerce.number().int().min(30).default(900),
  /** Backoff retry cơ sở, ms: lần thử n lỗi thì chờ JOB_BACKOFF_MS * 2^(n-1) trước lần sau. */
  JOB_BACKOFF_MS: z.coerce.number().int().min(0).default(5000),
  GIT_TIMEOUT_SECONDS: z.coerce.number().int().min(1).max(600).default(60),
  PREVIEW_BASE_DOMAIN: z.string().default('preview.localhost'),
  PREVIEW_DEFAULT_TTL_SECONDS: z.coerce.number().int().positive().default(3600),
  CLEANUP_SWEEP_SECONDS: z.coerce.number().int().min(5).default(60),
  /**
   * Env cho template khi build preview/deploy (infrastructure/template-env.ts): `HUB_API_URL` của site = Hub CMS công khai.
   * Dev Hub (GameId dev như 1044 chỉ có ở đây): https://dev.vplay.vn/website-api. Khác VPLAY_HUB_API_URL của API.
   */
  SITE_HUB_API_URL: z.url().default('https://vplay.vn/website-api'),
  /** `NEXT_PUBLIC_SDK_ENV` của site: chọn host bảng xếp hạng (prod `game-services-api`, dev `dev-game-services-api`). */
  SITE_SDK_ENV: z.enum(['prod', 'dev']).default('prod'),
  /**
   * Object storage của nền tảng (cùng bucket với API): worker ghi bản sao ảnh gốc của template để editor xem.
   * Tuỳ chọn: thiếu thì analyze vẫn chạy nhưng slot không có ảnh gốc.
   */
  OBJECT_STORAGE_ENDPOINT: z.url().optional(),
  OBJECT_STORAGE_REGION: z.string().default('us-east-1'),
  OBJECT_STORAGE_BUCKET: z.string().min(3).optional(),
  OBJECT_STORAGE_ACCESS_KEY: z.string().min(1).optional(),
  OBJECT_STORAGE_SECRET_KEY: z.string().min(1).optional(),
  OBJECT_STORAGE_ROOT_FOLDER: z.string().optional(),
  /**
   * CHỈ DEV, tạm thời tới Phase 7: thư mục chứa source template theo `adapterKey` (vd `<repo>/templates`).
   * Clone vật lý commit đã pin chưa có, nên analyze đọc source từ đây. Đường dẫn tương đối tính từ thư mục chạy worker.
   */
  TEMPLATE_SOURCE_ROOT: z.string().min(1).optional(),
  /** Kích thước tối đa một asset (byte), cùng giá trị với API: ảnh AI sau khi encode không được vượt. */
  ASSET_MAX_BYTES: z.coerce.number().int().min(1024).default(25 * 1024 * 1024),

  // ---- Sinh ảnh AI (docs/architecture/ai-image-generation.md). CHỈ worker đọc key; API không gọi provider. ----
  /** Driver: `gemini` (Google Generative Language API) | `noop` (ảnh màu đặc, dev/test). Bỏ trống: có AI_IMAGE_KEY thì `gemini`, không thì `noop`. */
  AI_IMAGE_PROVIDER: z.enum(['noop', 'gemini']).optional(),
  /** API key Gemini (secret). Không log, không ghi DB/payload. */
  AI_IMAGE_KEY: z.string().min(1).optional(),
  /** Model sinh ảnh: Gemini image (`gemini-*-image*`, gọi `:generateContent`) hoặc Imagen (`imagen-*`, gọi `:predict`). */
  AI_IMAGE_MODEL: z.string().regex(/^[a-z0-9][a-z0-9.-]{1,80}$/).default('gemini-2.5-flash-image'),
  AI_IMAGE_API_URL: z.url().default('https://generativelanguage.googleapis.com/v1beta'),
  /** Timeout mỗi lần gọi provider, ms. */
  AI_IMAGE_TIMEOUT_MS: z.coerce.number().int().min(1000).max(600_000).default(120_000),
  /** Ảnh ứng viên không được manifest nào tham chiếu bị xoá sau chừng này ngày (mặc định tạm, chờ duyệt). */
  AI_IMAGE_RETENTION_DAYS: z.coerce.number().int().min(1).max(365).default(7),
});

export type AiImageProviderKey = 'noop' | 'gemini';
export type Env = Omit<z.infer<typeof envSchema>, 'AI_IMAGE_PROVIDER'> & { AI_IMAGE_PROVIDER: AiImageProviderKey };

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Cấu hình môi trường không hợp lệ:\n${lines}`);
  }
  const env = parsed.data;
  const provider: AiImageProviderKey = env.AI_IMAGE_PROVIDER ?? (env.AI_IMAGE_KEY ? 'gemini' : 'noop');
  if (provider === 'gemini' && !env.AI_IMAGE_KEY) throw new Error('Cấu hình môi trường không hợp lệ:\n  - AI_IMAGE_KEY: bắt buộc khi AI_IMAGE_PROVIDER=gemini');
  if (env.NODE_ENV === 'production' && provider === 'noop') {
    throw new Error('Production cần driver sinh ảnh thật: đặt AI_IMAGE_KEY (AI_IMAGE_PROVIDER=gemini). Driver noop chỉ dùng cho dev/test.');
  }
  return { ...env, AI_IMAGE_PROVIDER: provider };
}

export const ENV = Symbol('ENV');
