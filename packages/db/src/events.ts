import pg from 'pg';
import type { DbOrTx } from './jobs.js';

/** Giới hạn payload NOTIFY của Postgres là 8000 byte; chừa khoảng an toàn. */
export const NOTIFY_MAX_BYTES = 7900;

/**
 * Gửi thông báo qua Postgres NOTIFY. Payload quá lớn thì KHÔNG gửi và trả `{ sent: false, reason }`
 * để nơi gọi log cảnh báo (kênh realtime chỉ để thông báo; REST mới là nguồn trạng thái chuẩn).
 */
export async function notify(db: DbOrTx, channel: string, payload: string): Promise<{ sent: true } | { sent: false; reason: string }> {
  const bytes = Buffer.byteLength(payload, 'utf8');
  if (bytes > NOTIFY_MAX_BYTES) return { sent: false, reason: `payload ${bytes} byte vượt giới hạn ${NOTIFY_MAX_BYTES}` };
  await db.$executeRaw`SELECT pg_notify(${channel}, ${payload})`;
  return { sent: true };
}

export interface ListenOptions {
  /** Báo lỗi kết nối (để log); listener tự nối lại. */
  onError?: (err: Error) => void;
  /** Chờ trước khi nối lại, ms. Mặc định 1000. */
  reconnectMs?: number;
}

/**
 * LISTEN một kênh bằng kết nối `pg.Client` riêng (LISTEN không dùng được qua pool của Prisma).
 * Mất kết nối thì tự nối lại. Trả hàm đóng (async). Kênh phải là định danh SQL đơn giản.
 */
export async function listen(connectionString: string, channel: string, onMessage: (payload: string) => void, opts: ListenOptions = {}): Promise<() => Promise<void>> {
  if (!/^[a-z_][a-z0-9_]*$/.test(channel)) throw new Error(`Tên kênh không hợp lệ: ${channel}`);
  const reconnectMs = opts.reconnectMs ?? 1000;
  let client: pg.Client | null = null;
  let closed = false;
  let timer: NodeJS.Timeout | undefined;

  const connect = async (): Promise<void> => {
    const c = new pg.Client({ connectionString });
    c.on('notification', (msg) => {
      if (msg.channel === channel && msg.payload !== undefined) onMessage(msg.payload);
    });
    c.on('error', (err) => {
      opts.onError?.(err);
      drop(c);
    });
    c.on('end', () => drop(c));
    try {
      await c.connect();
      await c.query(`LISTEN ${channel}`);
    } catch (err) {
      await c.end().catch(() => undefined);
      throw err;
    }
    if (closed) {
      await c.end().catch(() => undefined);
      return;
    }
    client = c;
  };

  /** Kết nối đang dùng bị lỗi/đóng: bỏ nó và hẹn nối lại. */
  const drop = (c: pg.Client) => {
    if (client !== c) return;
    client = null;
    c.end().catch(() => undefined);
    scheduleReconnect();
  };

  const scheduleReconnect = () => {
    if (closed || timer) return;
    timer = setTimeout(() => {
      timer = undefined;
      if (closed) return;
      connect().catch((err: Error) => {
        opts.onError?.(err);
        scheduleReconnect();
      });
    }, reconnectMs);
  };

  await connect(); // lần đầu lỗi thì ném ra cho nơi gọi biết
  return async () => {
    closed = true;
    if (timer) clearTimeout(timer);
    const c = client;
    client = null;
    await c?.end().catch(() => undefined);
  };
}
