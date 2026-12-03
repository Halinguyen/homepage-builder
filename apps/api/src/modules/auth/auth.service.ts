import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { authConfig } from './auth.config.js';
import { ALL_ACTIONS, splitAction, type AuthUser } from '@wp/contracts';
import type { Session } from './auth.types.js';
import { IamClient } from './iam.client.js';
import { SessionStore } from './session.store.js';

/**
 * Danh sách action IAM trả về (`authz/access`) -> quyền theo code cho FE.
 * Vai trò "toàn bộ quyền" (`all_permissions`) được IAM trả là `*`; `project:*` là mọi verb của một code.
 * Hai dạng này mở ra thành các action đã khai báo trong catalog (`ALL_ACTIONS`). Bỏ `app:*` (chỉ là quyền vào app).
 */
export function toProfilePermissions(actions: readonly string[]): AuthUser['permissions'] {
  const expanded = actions.flatMap((a): readonly string[] => {
    if (a === '*') return ALL_ACTIONS;
    const { code, verb } = splitAction(a);
    return verb === '*' ? ALL_ACTIONS.filter((x) => splitAction(x).code === code) : [a];
  });
  const byCode = new Map<string, AuthUser['permissions'][number]>();
  for (const a of expanded) {
    const { code, verb } = splitAction(a);
    if (!code || !verb || code === 'app') continue;
    const entry = byCode.get(code) ?? { code, actions: {} };
    entry.actions[verb] = true;
    byCode.set(code, entry);
  }
  return [...byCode.values()];
}

interface PendingLogin {
  verifier: string;
  nonce: string;
  returnTo: string;
  expiresAt: number;
}

const LOGIN_TTL_MS = 10 * 60 * 1000;
const rand = () => randomBytes(32).toString('base64url');

/** Chỉ nhận đường dẫn tương đối trong FE (chống open redirect). */
export function safeReturnTo(value: string | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return '/';
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\\]/.test(value)) return '/';
  return value;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly pending = new Map<string, PendingLogin>();

  constructor(
    private readonly iam: IamClient,
    private readonly sessions: SessionStore,
  ) {}

  /** Bước 1: tạo state/nonce/PKCE, trả URL authorize của IAM. `state` cũng đặt vào cookie để buộc với trình duyệt. */
  async startLogin(returnTo: string | undefined): Promise<{ url: string; state: string }> {
    if (!this.iam.configured) {
      this.logger.error('Thiếu IAM_CLIENT_SECRET: chưa cấu hình đăng nhập VLIVE IAM');
      throw new ServiceUnavailableException('Đăng nhập chưa được cấu hình');
    }
    this.prune();
    const state = rand();
    const verifier = rand();
    const nonce = rand();
    this.pending.set(state, { verifier, nonce, returnTo: safeReturnTo(returnTo), expiresAt: Date.now() + LOGIN_TTL_MS });
    const challenge = createHash('sha256').update(verifier).digest('base64url');
    return { url: await this.iam.authorizeUrl({ state, nonce, challenge }), state };
  }

  /**
   * Bước 2: callback. Trả `redirect` (về FE) và, khi thành công, `sessionId` để đặt cookie.
   * Mọi thất bại cho người dùng cùng một mã `login_failed`; chi tiết chỉ ở log.
   */
  async finishLogin(p: { code?: string; state?: string; cookieState?: string; error?: string }): Promise<{ redirect: string; sessionId?: string }> {
    const web = authConfig().webUrl;
    const fail = (reason: string) => ({ redirect: `${web}/auth/login?error=${reason}` });

    // state dùng một lần và phải trùng cookie của đúng trình duyệt đã bắt đầu đăng nhập
    const entry = p.state ? this.pending.get(p.state) : undefined;
    if (p.state) this.pending.delete(p.state);
    if (!entry || entry.expiresAt < Date.now() || !p.cookieState || p.cookieState !== p.state) return fail('login_failed');

    if (p.error) return fail(p.error === 'access_denied' ? 'access_denied' : 'login_failed');
    if (!p.code) return fail('login_failed');

    try {
      const { idToken, claims } = await this.iam.exchangeCode(p.code, entry.verifier, entry.nonce);
      const ttl = authConfig().sessionTtlSeconds * 1000;
      const sessionId = rand();
      await this.sessions.create(sessionId, {
        sub: claims.sub!,
        email: claims.email ?? '',
        name: claims.name ?? claims.email ?? '',
        sid: claims.sid!,
        idToken,
        // Trần của phiên BE; phiên SSO ở IAM vẫn được kiểm ở mỗi request nên IAM kết thúc sớm hơn thì BE cũng hết.
        expiresAt: Date.now() + ttl,
      });
      return { redirect: `${web}${entry.returnTo}`, sessionId };
    } catch (err) {
      if (err instanceof ServiceUnavailableException) return fail('unavailable');
      this.logger.warn(`Đăng nhập thất bại: ${(err as Error).message}`);
      return fail('login_failed');
    }
  }

  getSession(sessionId: string | undefined): Promise<Session | undefined> {
    return sessionId ? this.sessions.get(sessionId) : Promise.resolve(undefined);
  }

  /** Phiên BE còn hợp lệ và phiên SSO ở IAM còn sống. Hết thì xoá luôn phiên BE. */
  async validate(sessionId: string | undefined): Promise<Session | undefined> {
    const s = await this.getSession(sessionId);
    if (!s) return undefined;
    if (!(await this.iam.isSessionActive(s.sid))) {
      await this.sessions.delete(sessionId!);
      return undefined;
    }
    return s;
  }

  /** Xoá phiên BE; trả URL đăng xuất khỏi IAM nếu có (FE điều hướng tới đó để kết thúc SSO). */
  async logout(sessionId: string | undefined): Promise<string | undefined> {
    const s = await this.getSession(sessionId);
    if (!sessionId || !s) return undefined;
    await this.sessions.delete(sessionId);
    this.iam.forgetSession(s.sid);
    return this.iam.logoutUrl(s.idToken, rand());
  }

  /** Back-channel logout: IAM báo một phiên SSO đã kết thúc. */
  async backchannelLogout(logoutToken: string): Promise<void> {
    const sid = await this.iam.verifyLogoutToken(logoutToken);
    const n = await this.sessions.deleteBySid(sid);
    this.iam.forgetSession(sid);
    this.logger.log(`Back-channel logout: huỷ ${n} phiên`);
  }

  async profile(s: Session): Promise<AuthUser> {
    const actions = await this.iam.permissions(s.sub);
    return { id: s.sub, email: s.email, name: s.name, permissions: toProfilePermissions(actions) };
  }

  private prune(): void {
    const now = Date.now();
    for (const [k, v] of this.pending) if (v.expiresAt < now) this.pending.delete(k);
    if (this.pending.size > 10_000) this.pending.clear();
  }
}
