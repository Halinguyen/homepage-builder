import { authConfig } from './auth.config.js';

export function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (header ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    if (k && !(k in out)) {
      try {
        out[k] = decodeURIComponent(part.slice(i + 1).trim());
      } catch {
        // cookie hỏng: bỏ qua
      }
    }
  }
  return out;
}

/** `__Host-` bắt buộc Secure, Path=/ và không có Domain: chống cookie bị ghi đè từ subdomain. */
export const sessionCookieName = () => (authConfig().cookieSecure ? '__Host-cs_session' : 'cs_session');
export const loginCookieName = () => (authConfig().cookieSecure ? '__Host-cs_login' : 'cs_login');

export function serializeCookie(name: string, value: string, maxAgeSeconds: number): string {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAgeSeconds}`];
  if (authConfig().cookieSecure) parts.push('Secure');
  return parts.join('; ');
}

export const clearCookie = (name: string) => serializeCookie(name, '', 0);
