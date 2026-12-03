import {
  CanActivate,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { authConfig } from './auth.config.js';
import { IS_PUBLIC, REQUIRED_ACTION } from './auth.decorators.js';
import { AuthService } from './auth.service.js';
import type { Session } from './auth.types.js';
import { parseCookies, sessionCookieName } from './cookies.js';
import { IamClient } from './iam.client.js';
import { requestContext } from '../../common/request-context.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Guard toàn cục. Thứ tự: chống CSRF -> route công khai -> phiên BE + phiên IAM -> quyền.
 *  - Chưa đăng nhập, phiên hết hạn hoặc IAM đã đăng xuất: 401.
 *  - Đăng nhập rồi nhưng IAM trả DENY: 403.
 *  - IAM không trả lời được: 503 (do IamClient ném). Không bao giờ gộp vào 403 (BB-7).
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
    private readonly iam: IamClient,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, targets) === true;

    const req = context.switchToHttp().getRequest<{
      method: string;
      headers: Record<string, string | undefined>;
      session?: Session;
    }>();

    this.checkOrigin(req.method, req.headers.origin, isPublic);
    if (isPublic) return true;

    const session = await this.auth.validate(parseCookies(req.headers.cookie)[sessionCookieName()]);
    if (!session) throw new UnauthorizedException('Chưa đăng nhập hoặc phiên đã hết hạn');
    req.session = session;
    requestContext.setUser(session.sub);

    const action = this.reflector.getAllAndOverride<string | undefined>(REQUIRED_ACTION, targets);
    if (!action) return true;

    const decision = await this.iam.check(session.sub, action);
    if (!decision.allowed) throw new ForbiddenException(`Thiếu quyền ${action}`);
    return true;
  }

  /**
   * Phiên nằm trong cookie nên request đổi dữ liệu phải đến từ FE của mình.
   * Có `Origin` thì phải nằm trong danh sách cho phép; route có xác thực mà không có `Origin` thì từ chối.
   * Route công khai không có `Origin` (IAM gọi back-channel) thì cho qua.
   */
  private checkOrigin(method: string, origin: string | undefined, isPublic: boolean): void {
    if (SAFE_METHODS.has(method.toUpperCase())) return;
    if (origin ? authConfig().allowedOrigins.includes(origin.replace(/\/+$/, '')) : isPublic) return;
    throw new ForbiddenException('Origin không được phép');
  }
}
