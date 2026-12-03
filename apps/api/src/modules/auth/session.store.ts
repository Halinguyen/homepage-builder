import { createHash } from 'node:crypto';
import type { Session } from './auth.types.js';

/**
 * Nơi giữ phiên của BE. Khoá = SHA-256 của giá trị cookie (không giữ giá trị thô).
 * Bản này nằm trong bộ nhớ (một replica). Chạy nhiều replica thì thay bằng store dùng chung (vd. bảng Postgres)
 * (xem KIEN_TRUC.md mục 24): chỉ cần hiện thực lại lớp này.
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
