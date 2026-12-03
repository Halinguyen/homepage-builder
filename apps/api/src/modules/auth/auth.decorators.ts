import { SetMetadata, createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Session } from './auth.types.js';

export { Actions } from '@wp/contracts';

export const IS_PUBLIC = 'auth:public';
export const REQUIRED_ACTION = 'auth:action';

/** Bỏ qua kiểm tra đăng nhập cho route này. */
export const Public = () => SetMetadata(IS_PUBLIC, true);

/** Yêu cầu IAM cho phép `action` (xem Actions trong @wp/contracts; catalog ở apps/api/iam/catalog.json). */
export const RequirePermission = (action: string) => SetMetadata(REQUIRED_ACTION, action);

/** Phiên BE của người đang gọi (guard đã kiểm tra). */
export const CurrentSession = createParamDecorator((_: unknown, ctx: ExecutionContext): Session => {
  return ctx.switchToHttp().getRequest<{ session: Session }>().session;
});
