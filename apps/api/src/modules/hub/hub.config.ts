/** Cấu hình gọi VPlay Hub API. Đọc env mỗi lần gọi để test đổi được (giống `auth.config.ts`). */
export type HubMode = 'http' | 'fake';

export interface HubFakeGame {
  gameId: string;
  name?: string;
}

export interface HubConfig {
  /** Gốc Hub API, không có `/` cuối. Mặc định `https://hub.vplay.vn/hub-api`. */
  baseUrl: string;
  /** Thời gian chờ tối đa mỗi request tới Hub (ms). */
  timeoutMs: number;
  /** `http` (mặc định) = gọi Hub thật; `fake` = danh sách game giả từ env, CHỈ dev/test (production từ chối khởi động). */
  mode: HubMode;
  /** Danh sách game của `FakeHubClient` (mode `fake`), từ `VPLAY_HUB_FAKE_GAMES`. */
  fakeGames: HubFakeGame[];
}

export const DEFAULT_HUB_API_URL = 'https://hub.vplay.vn/hub-api';
export const DEFAULT_HUB_TIMEOUT_MS = 5000;

/** `VPLAY_HUB_FAKE_GAMES="35,36:Tên game"`: id số 1–7 chữ số, tên tuỳ chọn sau `:`. Mục sai định dạng bị bỏ qua. */
export function parseFakeGames(raw: string | undefined): HubFakeGame[] {
  const out: HubFakeGame[] = [];
  for (const part of (raw ?? '').split(',')) {
    const [id = '', ...rest] = part.split(':');
    const gameId = id.trim();
    if (!/^[1-9]\d{0,6}$/.test(gameId) || out.some((g) => g.gameId === gameId)) continue;
    const name = rest.join(':').trim();
    out.push(name ? { gameId, name } : { gameId });
  }
  return out;
}

export function hubConfig(env: NodeJS.ProcessEnv = process.env): HubConfig {
  const timeout = Number(env.VPLAY_HUB_TIMEOUT_MS);
  return {
    baseUrl: (env.VPLAY_HUB_API_URL?.trim() || DEFAULT_HUB_API_URL).replace(/\/+$/, ''),
    timeoutMs: Number.isInteger(timeout) && timeout > 0 ? timeout : DEFAULT_HUB_TIMEOUT_MS,
    mode: env.VPLAY_HUB_MODE?.trim() === 'fake' ? 'fake' : 'http',
    fakeGames: parseFakeGames(env.VPLAY_HUB_FAKE_GAMES),
  };
}


/**
 * Hub CMS công khai (`vplay.vn/website-api`): nguồn dữ liệu động của site game (config, slides, posts). Nền tảng
 * dùng nó để lấy tên + logo game (`/api/frontend/config?game_id=`). KHÁC host `hub.vplay.vn/hub-api` ở trên
 * (danh sách game người dùng được quản lý, còn chờ Hub). Cũng là mặc định của `HUB_API_URL` mà worker ghi cho template.
 */
export interface HubCmsConfig {
  /** Gốc Hub CMS, kết thúc `/website-api`, không có `/` cuối. */
  baseUrl: string;
  timeoutMs: number;
}

export const DEFAULT_HUB_CMS_URL = 'https://vplay.vn/website-api';
export const DEFAULT_HUB_CMS_TIMEOUT_MS = 10_000;

export function hubCmsConfig(env: NodeJS.ProcessEnv = process.env): HubCmsConfig {
  const timeout = Number(env.VPLAY_HUB_CMS_TIMEOUT_MS);
  return {
    baseUrl: (env.VPLAY_HUB_CMS_URL?.trim() || DEFAULT_HUB_CMS_URL).replace(/\/+$/, ''),
    timeoutMs: Number.isInteger(timeout) && timeout > 0 ? timeout : DEFAULT_HUB_CMS_TIMEOUT_MS,
  };
}
