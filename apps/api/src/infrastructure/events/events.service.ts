import { Inject, Injectable, Logger, type OnModuleDestroy } from '@nestjs/common';
import { EVENTS_CHANNEL, platformEventSchema, type PlatformEvent } from '@wp/contracts';
import { listen, notify, type Db } from '@wp/db';
import { Observable, Subject, filter } from 'rxjs';
import { ENV, type Env } from '../../config/env.js';
import { DB } from '../database/database.module.js';

/**
 * Sự kiện realtime qua Postgres NOTIFY/LISTEN: worker NOTIFY, API LISTEN rồi phân phối tới client bằng SSE.
 * Đây chỉ là kênh thông báo; REST `/jobs/:id` mới là nguồn trạng thái chuẩn (KIEN_TRUC 13.2).
 */
@Injectable()
export class EventsService implements OnModuleDestroy {
  private readonly logger = new Logger(EventsService.name);
  private readonly subject = new Subject<PlatformEvent>();
  /** Kết nối LISTEN riêng, mở lần đầu có người nghe (dùng chung promise để hai SSE đồng thời không mở hai lần). */
  private listening?: Promise<() => Promise<void>>;

  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(ENV) private readonly env: Env,
  ) {}

  private ensureListening(): Promise<() => Promise<void>> {
    this.listening ??= listen(
      this.env.DATABASE_URL,
      EVENTS_CHANNEL,
      (raw) => {
        try {
          const parsed = platformEventSchema.safeParse(JSON.parse(raw));
          if (parsed.success) this.subject.next(parsed.data as PlatformEvent);
        } catch {
          // thông điệp hỏng: bỏ qua
        }
      },
      { onError: (err) => this.logger.warn(`LISTEN ${EVENTS_CHANNEL} lỗi, sẽ nối lại: ${err.message}`) },
    ).catch((err: unknown) => {
      this.listening = undefined; // lần sau thử lại
      throw err;
    });
    return this.listening;
  }

  async publish(event: PlatformEvent): Promise<void> {
    const r = await notify(this.db, EVENTS_CHANNEL, JSON.stringify(event));
    if (!r.sent) this.logger.warn(`Bỏ qua event ${event.eventType}: ${r.reason}`);
  }

  async stream(projectId?: string): Promise<Observable<PlatformEvent>> {
    await this.ensureListening();
    return this.subject.pipe(filter((e) => !projectId || e.projectId === projectId));
  }

  async onModuleDestroy(): Promise<void> {
    this.subject.complete();
    const close = await this.listening?.catch(() => undefined);
    await close?.();
  }
}
