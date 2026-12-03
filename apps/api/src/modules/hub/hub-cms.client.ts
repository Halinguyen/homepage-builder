import { Logger } from '@nestjs/common';
import type { GameIdCheckResult } from '@wp/contracts';
import { hubCmsConfig, type HubCmsConfig } from './hub.config.js';

/**
 * Kiểm GameId qua Hub CMS công khai: `GET {VPLAY_HUB_CMS_URL}/api/frontend/config?game_id=<id>&language_name=vi`,
 * không token. Đây KHÔNG phải kiểm quyền "người này quản lý game X" (việc đó chờ endpoint của `hub.vplay.vn/hub-api`,
 * xem `hub.client.ts`); nó chỉ trả lời "game X có tồn tại trên Hub CMS không" và lấy tên + logo để hiển thị.
 *
 * Bẫy: Hub CMS trả HTTP 200 cho MỌI `game_id`, id lạ thì trả trang mặc định "Vplay" với `site_logo_url: ""`.
 * Nên id hợp lệ khi `site_logo_url != ""` hoặc (`site_name != ""` và `site_name != "Vplay"`).
 *
 * Fail-open có chủ đích (khác `HttpHubClient`): Hub lỗi/timeout/body lạ => `ok: null` (cảnh báo, không chặn),
 * vì đây chỉ là kiểm tra dữ liệu nhập, không phải quyết định quyền. Không bao giờ ném lỗi.
 */
export interface HubCmsClient {
  checkGame(gameId: string): Promise<GameIdCheckResult>;
}

export const HUB_CMS_CLIENT = Symbol('HUB_CMS_CLIENT');

/** Tên trang mặc định Hub trả cho id không tồn tại. */
const HUB_DEFAULT_SITE_NAME = 'Vplay';

type FetchFn = typeof fetch;

/** Phân loại body `/api/frontend/config` (phong bì `{ success, data }`). `undefined` = body không đúng dạng. */
export function classifyHubConfig(gameId: string, body: unknown): GameIdCheckResult | undefined {
  if (typeof body !== 'object' || body === null) return undefined;
  const env = body as { success?: unknown; data?: unknown };
  if (env.success === false) return undefined;
  const data = 'data' in env ? env.data : body;
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return undefined;
  const { site_name, site_logo_url } = data as { site_name?: unknown; site_logo_url?: unknown };
  const name = typeof site_name === 'string' ? site_name.trim() : '';
  const logo = typeof site_logo_url === 'string' ? site_logo_url.trim() : '';
  const known = logo !== '' || (name !== '' && name !== HUB_DEFAULT_SITE_NAME);
  if (!known) return { ok: false, gameId, reason: 'GAME_NOT_FOUND' };
  // Chỉ trả logo http(s) để FE gắn vào <img> an toàn.
  return { ok: true, gameId, siteName: name, logoUrl: /^https?:\/\//i.test(logo) ? logo : null };
}

export class HttpHubCmsClient implements HubCmsClient {
  private readonly logger = new Logger(HttpHubCmsClient.name);
  /** Cache ngắn cho kết quả chắc chắn (true/false): form gọi khi blur rồi lại kiểm khi lưu. Không cache `ok: null`. */
  private readonly cache = new Map<string, { at: number; result: GameIdCheckResult }>();
  static readonly CACHE_TTL_MS = 60_000;
  private static readonly CACHE_MAX = 500;

  constructor(
    private readonly cfg: HubCmsConfig = hubCmsConfig(),
    private readonly fetchFn: FetchFn = (...args) => fetch(...args),
    private readonly now: () => number = Date.now,
  ) {}

  async checkGame(gameId: string): Promise<GameIdCheckResult> {
    const hit = this.cache.get(gameId);
    if (hit && this.now() - hit.at < HttpHubCmsClient.CACHE_TTL_MS) return hit.result;

    const result = await this.fetchCheck(gameId);
    if (result.ok !== null) {
      if (this.cache.size >= HttpHubCmsClient.CACHE_MAX) this.cache.clear();
      this.cache.set(gameId, { at: this.now(), result });
    }
    return result;
  }

  private async fetchCheck(gameId: string): Promise<GameIdCheckResult> {
    const url = `${this.cfg.baseUrl}/api/frontend/config?game_id=${encodeURIComponent(gameId)}&language_name=vi`;
    let res: Response;
    try {
      res = await this.fetchFn(url, {
        method: 'GET',
        headers: { Accept: 'application/json', 'X-Core-Api-Version': 'v1' },
        signal: AbortSignal.timeout(this.cfg.timeoutMs),
      });
    } catch (err) {
      const name = (err as Error)?.name;
      const reason = name === 'TimeoutError' || name === 'AbortError' ? 'TIMEOUT' : 'NETWORK';
      return this.unknown(gameId, reason, `GET /api/frontend/config ${reason}`);
    }
    if (!res.ok) return this.unknown(gameId, res.status >= 500 ? 'UPSTREAM_5XX' : 'UPSTREAM_UNEXPECTED', `GET /api/frontend/config HTTP ${res.status}`);

    const body: unknown = await res.json().catch(() => undefined);
    return classifyHubConfig(gameId, body) ?? this.unknown(gameId, 'MALFORMED_RESPONSE', 'GET /api/frontend/config trả body không đúng dạng');
  }

  private unknown(gameId: string, reason: string, detail: string): GameIdCheckResult {
    this.logger.warn(`Hub CMS không kiểm được GameId ${gameId}: ${detail}`);
    return { ok: null, gameId, reason };
  }
}

/** Hub CMS giả cho test: `games` = id có thật -> tên/logo; `down` = Hub không phản hồi (`ok: null`). */
export class FakeHubCmsClient implements HubCmsClient {
  readonly games = new Map<string, { siteName: string; logoUrl: string | null }>();
  down = false;
  readonly calls: string[] = [];

  checkGame(gameId: string): Promise<GameIdCheckResult> {
    this.calls.push(gameId);
    if (this.down) return Promise.resolve({ ok: null, gameId, reason: 'TIMEOUT' });
    const g = this.games.get(gameId);
    return Promise.resolve(g ? { ok: true, gameId, ...g } : { ok: false, gameId, reason: 'GAME_NOT_FOUND' });
  }
}
