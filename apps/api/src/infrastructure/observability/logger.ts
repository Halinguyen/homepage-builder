import { Inject, Injectable, type LoggerService } from '@nestjs/common';
import { pino, type Logger } from 'pino';
import { ENV, type Env } from '../../config/env.js';
import { requestContext } from '../../common/request-context.js';

/** Che mọi thứ có thể là secret nếu lỡ bị đưa vào log. */
export const REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'headers.authorization',
  'headers.cookie',
  '*.password',
  '*.token',
  '*.secret',
  '*.client_secret',
  '*.id_token',
  '*.access_token',
  '*.refresh_token',
];

export function createPino(level: string, service: string, env: string): Logger {
  return pino({
    level,
    base: { service, environment: env },
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: { paths: REDACT_PATHS, censor: '[REDACTED]' },
    // Gắn requestId/correlationId/userId từ ngữ cảnh hiện tại vào mọi dòng log.
    mixin: () => {
      const c = requestContext.get();
      return c ? { requestId: c.requestId, correlationId: c.correlationId, ...(c.userId ? { userId: c.userId } : {}) } : {};
    },
  });
}

/** Logger JSON có cấu trúc (pino), dùng làm logger của Nest. */
@Injectable()
export class AppLogger implements LoggerService {
  private readonly pino: Logger;

  constructor(@Inject(ENV) env: Env) {
    this.pino = createPino(env.LOG_LEVEL, 'api', env.NODE_ENV);
  }

  info(obj: object | string, msg?: string): void {
    if (typeof obj === 'string') this.pino.info(obj);
    else this.pino.info(obj, msg);
  }
  log(message: unknown, context?: string): void {
    this.pino.info({ context }, String(message));
  }
  error(message: unknown, trace?: string, context?: string): void {
    this.pino.error({ context, trace }, String(message));
  }
  warn(message: unknown, context?: string): void {
    this.pino.warn({ context }, String(message));
  }
  debug(message: unknown, context?: string): void {
    this.pino.debug({ context }, String(message));
  }
  verbose(message: unknown, context?: string): void {
    this.pino.trace({ context }, String(message));
  }
}
