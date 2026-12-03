import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

export interface RequestContext {
  requestId: string;
  correlationId: string;
  userId?: string;
}

const storage = new AsyncLocalStorage<RequestContext>();

export const requestContext = {
  run: <T>(ctx: RequestContext, fn: () => T): T => storage.run(ctx, fn),
  get: (): RequestContext | undefined => storage.getStore(),
  setUser(userId: string): void {
    const ctx = storage.getStore();
    if (ctx) ctx.userId = userId;
  },
};

const ID_PATTERN = /^[A-Za-z0-9._-]{8,64}$/;

/** Nhận id từ client nếu đúng dạng, không thì sinh mới (tránh log injection). */
export function pickId(candidate: string | undefined): string {
  return candidate && ID_PATTERN.test(candidate) ? candidate : randomUUID();
}
