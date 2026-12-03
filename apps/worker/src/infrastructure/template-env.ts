import type { Env } from '../config/env.js';

/**
 * Env truyền cho template `t0xx` khi build (preview và deploy), theo quy ước env chuẩn của template
 * (`templates/STANDARD.md`, tài liệu nguồn "API detect và dữ liệu động" mục 5.1):
 *
 * - Project có `gameId`: `NEXT_PUBLIC_API_MODE=real`, `HUB_API_URL` (Hub CMS công khai), `GAMEHUBID=<gameId>`,
 *   `NEXT_PUBLIC_SDK_ENV` (chọn host ranking prod/dev), `APP_URL` nếu biết domain.
 * - Không có `gameId`: `NEXT_PUBLIC_API_MODE=mock` (dữ liệu mẫu trong template), KHÔNG đặt `GAMEHUBID`.
 *
 * QUAN TRỌNG: `NEXT_PUBLIC_*` được Next nhúng vào bundle lúc BUILD, và template đọc `GAMEHUBID`/`HUB_API_URL`
 * lúc build (`Number(process.env.GAMEHUBID || 35)`). Đổi gameId của project chỉ có hiệu lực khi build lại
 * (preview mới / deployment mới); rollback dùng lại artifact cũ nên giữ game cũ. Thiếu env khi build thì site
 * rơi về GameId mặc định của template (35), nên runtime thật PHẢI truyền đủ env này cho bước build.
 */
export type TemplateApiMode = 'real' | 'mock';

export interface TemplateBuildEnvInput {
  gameId: string | null;
  /** Domain site (preview URL hoặc domain deploy). Không biết thì bỏ trống. */
  appUrl?: string | null;
}

export function templateBuildEnv(input: TemplateBuildEnvInput, env: Pick<Env, 'SITE_HUB_API_URL' | 'SITE_SDK_ENV'>): Record<string, string> {
  if (!input.gameId) return { NEXT_PUBLIC_API_MODE: 'mock', NEXT_PUBLIC_SDK_ENV: env.SITE_SDK_ENV };
  return {
    NEXT_PUBLIC_API_MODE: 'real',
    NEXT_PUBLIC_SDK_ENV: env.SITE_SDK_ENV,
    HUB_API_URL: env.SITE_HUB_API_URL.replace(/\/+$/, ''),
    GAMEHUBID: input.gameId,
    ...(input.appUrl ? { APP_URL: input.appUrl } : {}),
  };
}

export const apiModeOf = (buildEnv: Record<string, string>): TemplateApiMode => (buildEnv.NEXT_PUBLIC_API_MODE === 'real' ? 'real' : 'mock');
