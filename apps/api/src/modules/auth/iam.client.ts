import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';
import { authConfig } from './auth.config.js';

export interface Decision {
  allowed: boolean;
  reason: string;
}

export interface IdentityClaims extends JWTPayload {
  sid?: string;
  email?: string;
  name?: string;
  nonce?: string;
}

interface Cached<T> {
  value: T;
  expiresAt: number;
}

const TIMEOUT_MS = 10_000;

/**
 * Máy khách của VLIVE IAM. Chỉ làm ba việc: chạy luồng OIDC (authorize/token/jwks/logout),
 * hỏi `/v1/authz/*` bằng token `client_credentials`, và hỏi phiên SSO còn sống không.
 * Lỗi mạng hoặc 5xx luôn thành 503 (fail-closed), không bao giờ thành "từ chối" (BB-7).
 */
@Injectable()
export class IamClient {
  private readonly logger = new Logger(IamClient.name);
  private jwks?: ReturnType<typeof createRemoteJWKSet>;
  private endpoints?: Cached<Record<string, string>>;
  private appToken?: Cached<string>;
  private readonly sessionCache = new Map<string, Cached<boolean>>();
  private readonly decisionCache = new Map<string, Cached<unknown>>();

  private get cfg() {
    return authConfig();
  }

  get configured(): boolean {
    return this.cfg.clientSecret !== '';
  }

  // ---------- OIDC ----------

  private async discover(): Promise<Record<string, string>> {
    if (this.endpoints && this.endpoints.expiresAt > Date.now()) return this.endpoints.value;
    const res = await this.http(`${this.cfg.issuer}/.well-known/openid-configuration`);
    if (!res.ok) throw this.unavailable(`discovery HTTP ${res.status}`);
    const value = (await res.json()) as Record<string, string>;
    // IAM cấu hình sai issuer thì ID token cũng sẽ không khớp: dừng sớm cho dễ chẩn đoán.
    if (value.issuer?.replace(/\/+$/, '') !== this.cfg.issuer) throw this.unavailable('issuer trong discovery không khớp');
    this.endpoints = { value, expiresAt: Date.now() + 3600_000 };
    return value;
  }

  async authorizeUrl(p: { state: string; nonce: string; challenge: string }): Promise<string> {
    const ep = await this.discover();
    const q = new URLSearchParams({
      response_type: 'code',
      client_id: this.cfg.clientId,
      redirect_uri: this.cfg.redirectUri,
      scope: 'openid profile email',
      state: p.state,
      nonce: p.nonce,
      code_challenge: p.challenge,
      code_challenge_method: 'S256',
    });
    return `${this.need(ep, 'authorization_endpoint')}?${q.toString()}`;
  }

  private basicAuth(): string {
    const { clientId, clientSecret } = this.cfg;
    return `Basic ${Buffer.from(`${encodeURIComponent(clientId)}:${encodeURIComponent(clientSecret)}`).toString('base64')}`;
  }

  /** Đổi code lấy ID token (đã kiểm chữ ký, iss, aud, exp, nonce). Sai → ném Error thường. */
  async exchangeCode(code: string, verifier: string, nonce: string): Promise<{ idToken: string; claims: IdentityClaims }> {
    const ep = await this.discover();
    const res = await this.http(this.need(ep, 'token_endpoint'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: this.basicAuth() },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: this.cfg.redirectUri,
        code_verifier: verifier,
      }),
    });
    if (res.status >= 500) throw this.unavailable(`token HTTP ${res.status}`);
    const body = (await res.json().catch(() => ({}))) as { id_token?: string; error?: string };
    if (!res.ok || !body.id_token) {
      if (res.status === 401) this.logger.error('IAM từ chối client (sai IAM_CLIENT_ID hoặc IAM_CLIENT_SECRET?)');
      throw new Error(`token_exchange_failed:${body.error ?? res.status}`);
    }
    const claims = await this.verifyJwt(body.id_token, { audience: this.cfg.clientId });
    if (!claims.sub || !claims.sid) throw new Error('id_token thiếu sub/sid');
    if (claims.nonce !== nonce) throw new Error('nonce không khớp');
    return { idToken: body.id_token, claims };
  }

  /** Back-channel logout token (OIDC Back-Channel Logout 1.0). Trả `sid` cần huỷ. */
  async verifyLogoutToken(token: string): Promise<string> {
    const claims = await this.verifyJwt(token, { audience: this.cfg.clientId, typ: 'logout+jwt' });
    const events = claims.events as Record<string, unknown> | undefined;
    if (!events || !('http://schemas.openid.net/event/backchannel-logout' in events)) throw new Error('thiếu event logout');
    if ('nonce' in claims) throw new Error('logout token không được có nonce');
    if (typeof claims.sid !== 'string' || !claims.sid) throw new Error('logout token thiếu sid');
    return claims.sid;
  }

  private async verifyJwt(token: string, opts: { audience: string; typ?: string }): Promise<IdentityClaims> {
    const ep = await this.discover();
    this.jwks ??= createRemoteJWKSet(new URL(this.need(ep, 'jwks_uri')), { timeoutDuration: TIMEOUT_MS });
    const { payload } = await jwtVerify(token, this.jwks, {
      issuer: this.cfg.issuer,
      audience: opts.audience,
      algorithms: ['RS256'],
      clockTolerance: 30,
      requiredClaims: ['exp', 'iat'],
      ...(opts.typ ? { typ: opts.typ } : {}),
    });
    return payload as IdentityClaims;
  }

  /** URL đăng xuất khỏi IAM (RP-initiated logout); `undefined` nếu IAM không khai báo. */
  async logoutUrl(idToken: string, state: string): Promise<string | undefined> {
    const ep = await this.discover().catch(() => undefined);
    if (!ep?.end_session_endpoint) return undefined;
    const q = new URLSearchParams({
      id_token_hint: idToken,
      post_logout_redirect_uri: `${this.cfg.webUrl}/auth/login`,
      state,
    });
    return `${ep.end_session_endpoint}?${q.toString()}`;
  }

  // ---------- /v1 (token ứng dụng) ----------

  private async getAppToken(force = false): Promise<string> {
    if (!force && this.appToken && this.appToken.expiresAt > Date.now()) return this.appToken.value;
    const ep = await this.discover();
    const res = await this.http(this.need(ep, 'token_endpoint'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: this.basicAuth() },
      body: new URLSearchParams({ grant_type: 'client_credentials' }),
    });
    const body = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number };
    if (!res.ok || !body.access_token) throw this.unavailable(`client_credentials HTTP ${res.status}`);
    // Trừ 30 giây để không dùng token sắp hết hạn.
    this.appToken = { value: body.access_token, expiresAt: Date.now() + Math.max(10, (body.expires_in ?? 300) - 30) * 1000 };
    return this.appToken.value;
  }

  private async v1(path: string, init: { method?: string; body?: unknown } = {}): Promise<Response> {
    for (let attempt = 0; ; attempt++) {
      const token = await this.getAppToken(attempt > 0);
      const res = await this.http(`${this.cfg.issuer}/v1${path}`, {
        method: init.method ?? 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: init.body === undefined ? undefined : JSON.stringify(init.body),
      });
      // Token app bị thu hồi hoặc hết hạn sớm: lấy token mới đúng một lần.
      if (res.status === 401 && attempt === 0) continue;
      return res;
    }
  }

  private get rootResource() {
    return { ref: `app:${this.cfg.clientId}` };
  }

  /** `check(user, action)` trên nút gốc của ứng dụng. */
  check(sub: string, action: string): Promise<Decision> {
    return this.cached(`c|${sub}|${action}`, async () => {
      const res = await this.v1('/authz/check', { body: { subject: `user:${sub}`, action, resource: this.rootResource } });
      const body = (await res.json().catch(() => ({}))) as { allowed?: boolean; reason?: string; error?: { code?: string } };
      if (!res.ok || typeof body.allowed !== 'boolean') {
        // 422 UNKNOWN_ACTION nghĩa là chưa đồng bộ catalog: lỗi cấu hình, không phải "từ chối".
        throw this.unavailable(`authz/check HTTP ${res.status} ${body.error?.code ?? ''}`);
      }
      return { allowed: body.allowed, reason: body.reason ?? '' };
    });
  }

  /** Mọi action người này có trên nút gốc (để FE ẩn/hiện giao diện). */
  permissions(sub: string): Promise<string[]> {
    return this.cached(`a|${sub}`, async () => {
      const res = await this.v1('/authz/access', { body: { subject: `user:${sub}`, resource: this.rootResource } });
      const body = (await res.json().catch(() => ({}))) as { reason?: string; permissions?: string[] };
      if (!res.ok) throw this.unavailable(`authz/access HTTP ${res.status}`);
      return body.reason === 'OK' && Array.isArray(body.permissions) ? body.permissions : [];
    });
  }

  /** Phiên SSO của IAM còn sống không (đăng xuất ở app khác thì `false`). */
  async isSessionActive(sid: string): Promise<boolean> {
    const hit = this.sessionCache.get(sid);
    if (hit && hit.expiresAt > Date.now()) return hit.value;
    const res = await this.v1(`/sessions/${encodeURIComponent(sid)}`, { method: 'GET' });
    if (!res.ok) throw this.unavailable(`sessions HTTP ${res.status}`);
    const active = ((await res.json().catch(() => ({}))) as { active?: boolean }).active === true;
    this.remember(this.sessionCache, sid, active);
    return active;
  }

  forgetSession(sid: string): void {
    this.sessionCache.delete(sid);
  }

  // ---------- tiện ích ----------

  private async cached<T>(key: string, load: () => Promise<T>): Promise<T> {
    const hit = this.decisionCache.get(key);
    if (hit && hit.expiresAt > Date.now()) return hit.value as T;
    const value = await load();
    this.remember(this.decisionCache, key, value);
    return value;
  }

  private remember<T>(map: Map<string, Cached<T>>, key: string, value: T): void {
    const ttl = this.cfg.cacheTtlSeconds * 1000;
    if (ttl <= 0) return;
    if (map.size > 5000) {
      const now = Date.now();
      for (const [k, v] of map) if (v.expiresAt <= now) map.delete(k);
      if (map.size > 5000) map.clear();
    }
    map.set(key, { value, expiresAt: Date.now() + ttl });
  }

  private async http(url: string, init: RequestInit = {}): Promise<Response> {
    try {
      return await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch (err) {
      throw this.unavailable((err as Error).message);
    }
  }

  /** Endpoint bắt buộc phải có trong discovery của IAM. */
  private need(ep: Record<string, string>, key: string): string {
    const v = ep[key];
    if (!v) throw this.unavailable(`discovery thiếu ${key}`);
    return v;
  }

  private unavailable(detail: string): ServiceUnavailableException {
    this.logger.error(`VLIVE IAM không dùng được: ${detail}`);
    return new ServiceUnavailableException('Hệ thống xác thực tạm thời không khả dụng');
  }
}
