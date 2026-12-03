import { AsyncLocalStorage } from 'node:async_hooks';
import { pino, type Logger } from 'pino';

/** Ngữ cảnh của job đang chạy, để mọi dòng log mang jobId/correlationId (nối trace với request ở API). */
export interface JobLogContext {
  jobId: string;
  correlationId: string;
  projectId?: string;
}

export const jobContext = new AsyncLocalStorage<JobLogContext>();

export function createLogger(level: string, env: string): Logger {
  return pino({
    level,
    base: { service: 'worker', environment: env },
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: { paths: ['*.password', '*.token', '*.secret', '*.authorization', 'headers.authorization'], censor: '[REDACTED]' },
    mixin: () => jobContext.getStore() ?? {},
  });
}
