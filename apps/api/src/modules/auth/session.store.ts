import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import type { Db } from '@wp/db';
import { DB } from '../../infrastructure/database/database.module.js';
import type { Session } from './auth.types.js';

/**
 * Nơi giữ phiên của BE. Khoá = SHA-256 của giá trị cookie (không giữ giá trị thô).
 * Chạy thật dùng `PgSessionStore` (bảng `auth_sessions`, ADR 0005): API khởi động lại hay nhiều replica không mất phiên.
 * `MemorySessionStore` chỉ cho unit test.
 */
export abstract class SessionStore {
  abstract create(id: string, session: Session): Promise<void>;
  abstract get(id: string): Promise<Session | undefined>;
  abstract delete(id: string): Promise<void>;
  /** Back-channel logout: xoá mọi phiên BE gắn với `sid` của IAM. */
  abstract deleteBySid(sid: string): Promise<number>;
}

export const hashId = (id: string) => createHash('sha256').update(id).digest('hex');

export class MemorySessionStore extends SessionStore {
  private readonly byHash = new Map<string, Session>();

  create(id: string, session: Session): Promise<void> {
    if (this.byHash.size > 10_000) this.prune();
    this.byHash.set(hashId(id), session);
    return Promise.resolve();
  }

  get(id: string): Promise<Session | undefined> {
    const key = hashId(id);
    const s = this.byHash.get(key);
    if (s && s.expiresAt <= Date.now()) {
      this.byHash.delete(key);
      return Promise.resolve(undefined);
    }
    return Promise.resolve(s);
  }

  delete(id: string): Promise<void> {
    this.byHash.delete(hashId(id));
    return Promise.resolve();
  }

  deleteBySid(sid: string): Promise<number> {
    let n = 0;
    for (const [k, s] of this.byHash) {
      if (s.sid === sid) {
        this.byHash.delete(k);
        n++;
      }
    }
    return Promise.resolve(n);
  }

  private prune(): void {
    const now = Date.now();
    for (const [k, s] of this.byHash) if (s.expiresAt <= now) this.byHash.delete(k);
  }
}

/** Phiên trong Postgres (bảng `auth_sessions`). Phiên hết hạn bị xoá khi đọc tới và được dọn hàng loạt mỗi lần tạo phiên mới. */
@Injectable()
export class PgSessionStore extends SessionStore {
  constructor(@Inject(DB) private readonly db: Db) {
    super();
  }

  async create(id: string, s: Session): Promise<void> {
    // Đăng nhập không thường xuyên: dọn phiên hết hạn ở đây là đủ, không cần job định kỳ (index theo expires_at).
    await this.db.authSession.deleteMany({ where: { expiresAt: { lte: new Date() } } });
    await this.db.authSession.create({
      data: { idHash: hashId(id), sub: s.sub, email: s.email, name: s.name, sid: s.sid, idToken: s.idToken, expiresAt: new Date(s.expiresAt) },
    });
  }

  async get(id: string): Promise<Session | undefined> {
    const idHash = hashId(id);
    const row = await this.db.authSession.findUnique({ where: { idHash } });
    if (!row) return undefined;
    if (row.expiresAt.getTime() <= Date.now()) {
      await this.db.authSession.deleteMany({ where: { idHash } });
      return undefined;
    }
    return { sub: row.sub, email: row.email, name: row.name, sid: row.sid, idToken: row.idToken, expiresAt: row.expiresAt.getTime() };
  }

  async delete(id: string): Promise<void> {
    await this.db.authSession.deleteMany({ where: { idHash: hashId(id) } });
  }

  async deleteBySid(sid: string): Promise<number> {
    const r = await this.db.authSession.deleteMany({ where: { sid } });
    return r.count;
  }
}
