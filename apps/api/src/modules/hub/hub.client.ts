import { Logger } from '@nestjs/common';
import { ErrorCodes } from '@wp/contracts';
import { z } from 'zod';
import { AppError } from '../../common/errors.js';
import { hubConfig, type HubConfig } from './hub.config.js';

/**
 * Ranh giới tới VPlay Hub API (bước 2 của luồng clone: "người này có được làm website cho game X không").
 * Thiết kế và các câu hỏi còn mở: `docs/architecture/hub-integration.md`.
 *
 * Đăng ký trong `HubModule` (token `HUB_CLIENT`, chọn bản HTTP/giả theo `VPLAY_HUB_MODE`). Dùng ở `GET /api/v1/hub/games`
 * và khi tạo/sửa project có `gameId`. Bản HTTP chưa có endpoint danh sách game nên luôn 503 `NOT_IMPLEMENTED`.
 *
 * Quy tắc:
 * - Access token của Hub chỉ đi qua tham số, không lưu DB, không ghi log, không trả về FE.
 * - Lỗi Hub map sang lỗi chuẩn của API (`AppError`): 401 → 401 (cần đăng nhập Hub lại), 403 → 403,
 *   còn lại (5xx, timeout, lỗi mạng, body sai dạng, mã lạ) → 503 fail-closed, không bao giờ thành "cho qua".
 */

/** Ngôn ngữ Hub hỗ trợ qua header `Accept-Language` (theo tài liệu Hub). */
export type HubLanguage = 'vi' | 'en-US';

export interface HubProfile {
  /** ID tài khoản trên Hub, chuẩn hoá thành chuỗi (Hub có thể trả số). */
  id: string;
  /** Theo ví dụ hiện có là email, vd `linth@vtvlive.vn` (CHƯA xác nhận). */
  username: string;
  name?: string;
}

export interface HubRequestOptions {
  language?: HubLanguage;
}

/**
 * Người dùng nền tảng đang hỏi Hub. `sub`/`email` từ phiên IAM; `accessToken` là token Hub nếu sau này có
 * (cách A/B ở hub-integration.md mục 4). Cách C (service-to-service) chỉ cần `sub`/`email`.
 */
export interface HubCaller {
  sub: string;
  email?: string;
  accessToken?: string;
}

/** Một game người dùng được phép làm website. `gameId` = `GAMEHUBID` của template (CHƯA xác nhận, mục 9 câu 7). */
export interface HubGame {
  gameId: string;
  name: string;
  logoUrl?: string;
}

export interface HubClient {
  readonly mode: 'http' | 'fake';
  /** `GET {VPLAY_HUB_API_URL}/auth/profile`: tài khoản đang đăng nhập Hub ứng với `accessToken`. Chỉ cho biết danh tính. */
  getProfile(accessToken: string, opts?: HubRequestOptions): Promise<HubProfile>;
  /**
   * Các game `caller` được phép tạo website.
   * CHỜ HUB: chưa có endpoint (hub-integration.md mục 9, câu 1). Bản HTTP luôn ném 503 `NOT_IMPLEMENTED`.
   */
  listManageableGames(caller: HubCaller, opts?: HubRequestOptions): Promise<HubGame[]>;
  /** `caller` có được làm website cho `gameId` không. Cài bằng `listManageableGames` (không cache: gọi trước khi ghi). */
  canManageGame(caller: HubCaller, gameId: string, opts?: HubRequestOptions): Promise<boolean>;
}

/**
 * Schema nới lỏng cho `/auth/profile` vì body 200 CHƯA được Hub xác nhận (đoán từ payload JWT).
 * Nhận cả dạng trần `{ id, username, name }` lẫn dạng phong bì `{ success, data: {...} }` như Hub CMS (`website-api`).
 */
const rawProfileSchema = z.object({
  id: z.union([z.number().int(), z.string().min(1)]),
  username: z.string().min(1),
  name: z.string().nullish(),
});

export function parseHubProfile(body: unknown): HubProfile | undefined {
  const candidate =
    typeof body === 'object' && body !== null && 'data' in body && typeof (body as { data: unknown }).data === 'object'
      ? (body as { data: unknown }).data
      : body;
  const parsed = rawProfileSchema.safeParse(candidate);
  if (!parsed.success) return undefined;
  const { id, username, name } = parsed.data;
  return { id: String(id), username, ...(name ? { name } : {}) };
}

export const hubReauthRequired = () =>
  new AppError(ErrorCodes.Unauthenticated, 401, 'Phiên VPlay Hub không hợp lệ hoặc đã hết hạn. Hãy đăng nhập Hub lại.', { upstream: 'hub' });
export const hubForbidden = () => new AppError(ErrorCodes.Forbidden, 403, 'Tài khoản VPlay Hub không có quyền truy cập.', { upstream: 'hub' });
export const hubUnavailable = (reason: string) =>
  new AppError(ErrorCodes.Unavailable, 503, 'VPlay Hub tạm thời không khả dụng', { upstream: 'hub', reason });

type FetchFn = typeof fetch;

export class HttpHubClient implements HubClient {
  readonly mode = 'http' as const;
  private readonly logger = new Logger(HttpHubClient.name);

  constructor(
    private readonly cfg: HubConfig = hubConfig(),
    private readonly fetchFn: FetchFn = (...args) => fetch(...args),
  ) {}

  async getProfile(accessToken: string, opts: HubRequestOptions = {}): Promise<HubProfile> {
    const res = await this.request('/auth/profile', accessToken, opts);
    const body: unknown = await res.json().catch(() => undefined);
    const profile = parseHubProfile(body);
    if (!profile) throw this.unavailable('MALFORMED_RESPONSE', 'auth/profile trả body không đúng dạng');
    return profile;
  }

  listManageableGames(_caller: HubCaller, _opts: HubRequestOptions = {}): Promise<HubGame[]> {
    // TODO(Hub): chờ endpoint danh sách game theo người dùng — hub-integration.md mục 9, câu 1.
    // Fail-closed cho tới khi có; không suy quyền từ getProfile.
    return Promise.reject(this.unavailable('NOT_IMPLEMENTED', 'Hub chưa có endpoint danh sách game theo người dùng'));
  }

  async canManageGame(caller: HubCaller, gameId: string, opts: HubRequestOptions = {}): Promise<boolean> {
    return (await this.listManageableGames(caller, opts)).some((g) => g.gameId === gameId);
  }

  private async request(path: string, accessToken: string, opts: HubRequestOptions): Promise<Response> {
    if (!accessToken) throw hubReauthRequired();
    const headers: Record<string, string> = { Accept: 'application/json', Authorization: `Bearer ${accessToken}` };
    if (opts.language) headers['Accept-Language'] = opts.language;

    let res: Response;
    try {
      res = await this.fetchFn(`${this.cfg.baseUrl}${path}`, { method: 'GET', headers, signal: AbortSignal.timeout(this.cfg.timeoutMs) });
    } catch (err) {
      const name = (err as Error)?.name;
      if (name === 'TimeoutError' || name === 'AbortError') throw this.unavailable('TIMEOUT', `GET ${path} quá ${this.cfg.timeoutMs} ms`);
      // Không ghi `err` nguyên văn: một số runtime đưa cả request (có header) vào lỗi.
      throw this.unavailable('NETWORK', `GET ${path} lỗi mạng (${name ?? 'unknown'})`);
    }
    if (res.ok) return res;
    if (res.status === 401) throw hubReauthRequired();
    if (res.status === 403) throw hubForbidden();
    throw this.unavailable(res.status >= 500 ? 'UPSTREAM_5XX' : 'UPSTREAM_UNEXPECTED', `GET ${path} HTTP ${res.status}`);
  }

  private unavailable(reason: string, detail: string): AppError {
    this.logger.error(`VPlay Hub không dùng được: ${detail}`);
    return hubUnavailable(reason);
  }
}

/**
 * Hub giả cho dev/test (`VPLAY_HUB_MODE=fake`, CHỈ dev/test — production từ chối khởi động).
 * Mọi người dùng thấy `games` (từ `VPLAY_HUB_FAKE_GAMES`), trừ khi `gamesBySub` khai báo riêng.
 * `getProfile`: token hợp lệ là khoá của `profiles`.
 */
export class FakeHubClient implements HubClient {
  readonly mode = 'fake' as const;
  readonly profiles = new Map<string, HubProfile>();
  /** sub IAM → danh sách game riêng của người đó (ghi đè `games`). */
  readonly gamesBySub = new Map<string, HubGame[]>();
  /** Đặt để giả lập Hub sập (mọi lời gọi ném 503). */
  down = false;
  readonly calls: Array<{ method: 'getProfile' | 'listManageableGames' | 'canManageGame'; gameId?: string; language?: HubLanguage }> = [];

  constructor(public games: HubGame[] = []) {}

  getProfile(accessToken: string, opts: HubRequestOptions = {}): Promise<HubProfile> {
    this.calls.push({ method: 'getProfile', language: opts.language });
    if (this.down) return Promise.reject(hubUnavailable('UPSTREAM_5XX'));
    const p = this.profiles.get(accessToken);
    return p ? Promise.resolve(p) : Promise.reject(hubReauthRequired());
  }

  listManageableGames(caller: HubCaller, opts: HubRequestOptions = {}): Promise<HubGame[]> {
    this.calls.push({ method: 'listManageableGames', language: opts.language });
    if (this.down) return Promise.reject(hubUnavailable('UPSTREAM_5XX'));
    return Promise.resolve([...(this.gamesBySub.get(caller.sub) ?? this.games)]);
  }

  async canManageGame(caller: HubCaller, gameId: string, opts: HubRequestOptions = {}): Promise<boolean> {
    this.calls.push({ method: 'canManageGame', gameId, language: opts.language });
    if (this.down) throw hubUnavailable('UPSTREAM_5XX');
    return (this.gamesBySub.get(caller.sub) ?? this.games).some((g) => g.gameId === gameId);
  }
}

export const HUB_CLIENT = Symbol('HUB_CLIENT');

/** Chọn client theo `VPLAY_HUB_MODE`. Fake ở production là lỗi cấu hình: ném để API không khởi động. */
export function createHubClient(cfg: HubConfig = hubConfig(), nodeEnv: string | undefined = process.env.NODE_ENV): HubClient {
  if (cfg.mode === 'fake') {
    if (nodeEnv === 'production') throw new Error('VPLAY_HUB_MODE=fake không được dùng ở production');
    new Logger('HubClient').warn(`VPLAY_HUB_MODE=fake: danh sách game giả (${cfg.fakeGames.map((g) => g.gameId).join(', ') || 'rỗng'}), chỉ dùng dev/test`);
    return new FakeHubClient(cfg.fakeGames.map((g) => ({ gameId: g.gameId, name: g.name ?? `Game ${g.gameId}` })));
  }
  return new HttpHubClient(cfg);
}
