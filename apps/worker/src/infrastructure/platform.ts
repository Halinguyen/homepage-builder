import { Inject, Injectable, type OnApplicationShutdown } from '@nestjs/common';
import { EVENTS_CHANNEL, type PlatformEvent, type PlatformEventType } from '@wp/contracts';
import { createDb, notify, type Db } from '@wp/db';
import type { Logger } from 'pino';
import { ENV, type Env } from '../config/env.js';
import { createLogger } from '../logger.js';

export const DB = Symbol('DB');
export const LOGGER = Symbol('LOGGER');

export const infraProviders = [
  { provide: DB, inject: [ENV], useFactory: (env: Env): Db => createDb(env.DATABASE_URL, { max: env.WORKER_CONCURRENCY + 3 }) },
  { provide: LOGGER, inject: [ENV], useFactory: (env: Env): Logger => createLogger(env.LOG_LEVEL, env.NODE_ENV) },
];

/** Publish sự kiện realtime qua Postgres NOTIFY; API LISTEN rồi phân phối tới client bằng SSE. Lỗi publish không làm hỏng job. */
@Injectable()
export class EventPublisher implements OnApplicationShutdown {
  constructor(
    @Inject(LOGGER) private readonly log: Logger,
    @Inject(DB) private readonly db: Db,
  ) {}

  async publish<T>(type: PlatformEventType, ctx: { correlationId: string; projectId?: string | null; jobId?: string }, payload: T): Promise<void> {
    const event: PlatformEvent<T> = {
      eventId: crypto.randomUUID(),
      eventType: type,
      occurredAt: new Date().toISOString(),
      correlationId: ctx.correlationId,
      ...(ctx.projectId ? { projectId: ctx.projectId } : {}),
      ...(ctx.jobId ? { jobId: ctx.jobId } : {}),
      payload,
    };
    try {
      const r = await notify(this.db, EVENTS_CHANNEL, JSON.stringify(event));
      if (!r.sent) this.log.warn({ eventType: type, reason: r.reason }, 'bỏ qua event: payload quá lớn');
    } catch (e) {
      this.log.warn({ err: (e as Error).message }, 'publish event lỗi');
    }
  }

  async onApplicationShutdown(): Promise<void> {
    await this.db.$disconnect();
  }
}
