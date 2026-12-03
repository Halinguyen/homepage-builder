/** Cấu hình đăng nhập qua VLIVE IAM (OIDC). Đọc env mỗi lần gọi để test đổi được. */
export interface AuthConfig {
  issuer: string;
  clientId: string;
  clientSecret: string;
  /** URL callback của BE, phải khớp NGUYÊN VĂN `redirect_uris` đã đăng ký ở IAM. */
  redirectUri: string;
  /** Origin của FE: nơi quay về sau đăng nhập / đăng xuất. */
  webUrl: string;
  /** Origin được phép gọi API bằng cookie (CORS + kiểm Origin chống CSRF). */
  allowedOrigins: string[];
  cookieSecure: boolean;
  sessionTtlSeconds: number;
  /** Thời gian cache kết quả "phiên IAM còn sống" và quyết định quyền. */
  cacheTtlSeconds: number;
}

const trimSlash = (s: string) => s.replace(/\/+$/, '');

export function authConfig(env: NodeJS.ProcessEnv = process.env): AuthConfig {
  const webUrl = trimSlash(env.WEB_URL ?? 'http://localhost:7000');
  const num = (v: string | undefined, d: number) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);
  const origins = (env.CORS_ORIGINS ?? `${webUrl},http://localhost:5173,http://localhost:4200`)
    .split(',')
    .map((o) => trimSlash(o.trim()))
    .filter(Boolean);
  return {
    issuer: trimSlash(env.IAM_ISSUER ?? 'http://localhost:8480'),
    clientId: env.IAM_CLIENT_ID ?? 'website-platform',
    clientSecret: env.IAM_CLIENT_SECRET ?? '',
    redirectUri: env.IAM_REDIRECT_URI ?? 'http://localhost:3000/auth/callback',
    webUrl,
    allowedOrigins: [...new Set([webUrl, ...origins])],
    cookieSecure: (env.COOKIE_SECURE ?? (webUrl.startsWith('https://') ? 'true' : 'false')) === 'true',
    sessionTtlSeconds: num(env.SESSION_TTL_SECONDS, 8 * 3600),
    // 0 = không cache (dùng trong test). Tối đa 30 giây để thu hồi quyền kịp ngân sách của IAM (Q10).
    cacheTtlSeconds: env.AUTH_CACHE_TTL_SECONDS === '0' ? 0 : Math.min(30, num(env.AUTH_CACHE_TTL_SECONDS, 30)),
  };
}
