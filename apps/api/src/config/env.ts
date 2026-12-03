import { z } from 'zod';

const bool = z.enum(['true', 'false']).transform((v) => v === 'true');
const url = z.string().url();

/** Biến môi trường của API. Validate khi khởi động: thiếu hoặc sai thì dừng, không chạy nửa vời. */
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  WEB_URL: url.default('http://localhost:7000'),
  CORS_ORIGINS: z.string().optional(),

  DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, 'DATABASE_URL phải là postgresql://'),

  OBJECT_STORAGE_ENDPOINT: url,
  OBJECT_STORAGE_REGION: z.string().default('us-east-1'),
  OBJECT_STORAGE_BUCKET: z.string().min(3),
  OBJECT_STORAGE_ACCESS_KEY: z.string().min(1),
  OBJECT_STORAGE_SECRET_KEY: z.string().min(1),
  /** Thư mục gốc trong bucket dùng chung (vd `homepage-builder`). Trống = ghi thẳng ở gốc bucket. */
  OBJECT_STORAGE_ROOT_FOLDER: z.string().optional(),
  /** Kích thước tối đa một asset (byte). */
  ASSET_MAX_BYTES: z.coerce.number().int().min(1024).default(25 * 1024 * 1024),
  /** Hạn mức sinh ảnh AI mỗi ngày (UTC), đếm theo số ảnh yêu cầu. Mặc định tạm theo ai-image-generation.md mục 7, chờ duyệt. API không gọi provider và không cần key. */
  AI_IMAGE_QUOTA_USER_PER_DAY: z.coerce.number().int().min(0).default(50),
  AI_IMAGE_QUOTA_PROJECT_PER_DAY: z.coerce.number().int().min(0).default(200),

  // Đăng nhập qua VLIVE IAM (auth/auth.config.ts đọc trực tiếp; khai báo ở đây để kiểm khi khởi động).
  IAM_ISSUER: url.default('http://localhost:8480'),
  IAM_CLIENT_ID: z.string().regex(/^[a-z][a-z0-9-]{1,30}$/).default('website-platform'),
  IAM_CLIENT_SECRET: z.string().default(''),
  IAM_REDIRECT_URI: url.default('http://localhost:3000/auth/callback'),
  SESSION_TTL_SECONDS: z.coerce.number().int().positive().default(28800),
  AUTH_CACHE_TTL_SECONDS: z.coerce.number().int().min(0).max(30).default(30),
  COOKIE_SECURE: bool.optional(),

  // VPlay Hub API (modules/hub/hub.config.ts đọc trực tiếp): danh sách game người dùng được tạo website. Xem docs/architecture/hub-integration.md.
  VPLAY_HUB_API_URL: url.default('https://hub.vplay.vn/hub-api'),
  VPLAY_HUB_TIMEOUT_MS: z.coerce.number().int().min(100).max(60000).default(5000),
  /** `http` = Hub thật (chưa có endpoint danh sách game -> 503). `fake` = danh sách VPLAY_HUB_FAKE_GAMES, CHỈ dev/test. */
  VPLAY_HUB_MODE: z.enum(['http', 'fake']).default('http'),
  /** Mode fake: "35,36:Tên game" (id, tên tuỳ chọn). */
  VPLAY_HUB_FAKE_GAMES: z.string().optional(),

  // Hub CMS công khai (modules/hub/hub.config.ts đọc trực tiếp): tên/logo game, không token. Khác VPLAY_HUB_API_URL.
  VPLAY_HUB_CMS_URL: url.default('https://vplay.vn/website-api'),
  VPLAY_HUB_CMS_TIMEOUT_MS: z.coerce.number().int().min(100).max(60000).default(10000),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Cấu hình môi trường không hợp lệ:\n${lines}`);
  }
  const env = parsed.data;
  if (env.NODE_ENV === 'production') {
    if (!env.IAM_CLIENT_SECRET) throw new Error('Production bắt buộc có IAM_CLIENT_SECRET');
    if (!env.IAM_ISSUER.startsWith('https://')) throw new Error('Production bắt buộc IAM_ISSUER dùng https');
    if (env.VPLAY_HUB_MODE === 'fake') throw new Error('Production không được dùng VPLAY_HUB_MODE=fake (danh sách game giả)');
  }
  return env;
}

export const ENV = Symbol('ENV');
