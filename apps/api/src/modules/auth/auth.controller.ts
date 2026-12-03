import { BadRequestException, Body, Controller, Get, Headers, HttpCode, Post, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { authConfig } from './auth.config.js';
import { CurrentSession, Public } from './auth.decorators.js';
import { AuthService } from './auth.service.js';
import type { AuthUser } from '@wp/contracts';
import type { Session } from './auth.types.js';
import { clearCookie, loginCookieName, parseCookies, serializeCookie, sessionCookieName } from './cookies.js';

/**
 * Đăng nhập uỷ quyền hoàn toàn cho VLIVE IAM (OIDC Authorization Code + PKCE, BE là BFF).
 * BE không nhận mật khẩu và không tự quản lý tài khoản; trình duyệt chỉ giữ cookie phiên HttpOnly.
 */
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** FE điều hướng trình duyệt tới đây. `return_to` là đường dẫn trong FE (mặc định `/`). */
  @Public()
  @Get('login')
  async login(@Query('return_to') returnTo: string | undefined, @Res() res: Response): Promise<void> {
    const { url, state } = await this.auth.startLogin(returnTo);
    res.setHeader('Set-Cookie', serializeCookie(loginCookieName(), state, 600));
    res.redirect(302, url);
  }

  /** IAM chuyển trình duyệt về đây kèm `code` và `state`. */
  @Public()
  @Get('callback')
  async callback(
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Query('error') error: string | undefined,
    @Headers('cookie') cookieHeader: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    const cookies = parseCookies(cookieHeader);
    const r = await this.auth.finishLogin({ code, state, error, cookieState: cookies[loginCookieName()] });
    const setCookies = [clearCookie(loginCookieName())];
    if (r.sessionId) setCookies.push(serializeCookie(sessionCookieName(), r.sessionId, authConfig().sessionTtlSeconds));
    res.setHeader('Set-Cookie', setCookies);
    res.redirect(302, r.redirect);
  }

  /** Người dùng hiện tại và quyền; FE gọi khi tải trang để khôi phục phiên. */
  @Get('profile')
  profile(@CurrentSession() session: Session): Promise<AuthUser> {
    return this.auth.profile(session);
  }

  /**
   * Xoá phiên của BE. Nếu trả `logoutUrl`, FE điều hướng tới đó để kết thúc luôn phiên SSO ở IAM
   * (không thì lần đăng nhập sau sẽ tự vào lại mà không hỏi mật khẩu). Luôn trả 200.
   */
  @Public()
  @Post('logout')
  @HttpCode(200)
  async logout(
    @Headers('cookie') cookieHeader: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true; logoutUrl?: string }> {
    const sessionId = parseCookies(cookieHeader)[sessionCookieName()];
    const logoutUrl = await this.auth.logout(sessionId).catch(() => undefined);
    res.setHeader('Set-Cookie', clearCookie(sessionCookieName()));
    return { ok: true, ...(logoutUrl ? { logoutUrl } : {}) };
  }

  /** IAM gọi server-to-server khi một phiên SSO kết thúc (OIDC Back-Channel Logout). */
  @Public()
  @Post('backchannel-logout')
  @HttpCode(200)
  async backchannel(@Body() body: { logout_token?: unknown }, @Res({ passthrough: true }) res: Response): Promise<Record<string, never>> {
    res.setHeader('Cache-Control', 'no-store');
    if (typeof body?.logout_token !== 'string' || !body.logout_token) throw new BadRequestException('Thiếu logout_token');
    try {
      await this.auth.backchannelLogout(body.logout_token);
    } catch {
      throw new BadRequestException('logout_token không hợp lệ');
    }
    return {};
  }
}
