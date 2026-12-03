import type { Page } from '@wp/contracts';

/**
 * Phân trang theo con trỏ trên `id` UUIDv7 (tăng theo thời gian), sắp xếp giảm dần.
 * Con trỏ là base64url của id; sai dạng thì bỏ qua và trả từ đầu.
 */
export function decodeCursor(cursor: string | undefined): string | undefined {
  if (!cursor) return undefined;
  try {
    const id = Buffer.from(cursor, 'base64url').toString('utf8');
    return /^[0-9a-f-]{36}$/.test(id) ? id : undefined;
  } catch {
    return undefined;
  }
}

export const encodeCursor = (id: string) => Buffer.from(id, 'utf8').toString('base64url');

/** `rows` phải được lấy với `take: limit + 1`. */
export function toPage<T extends { id: string }, D>(rows: T[], limit: number, map: (row: T) => D): Page<D> {
  const hasMore = rows.length > limit;
  const items = rows.slice(0, limit);
  return { items: items.map(map), nextCursor: hasMore ? encodeCursor(items[items.length - 1]!.id) : null };
}
