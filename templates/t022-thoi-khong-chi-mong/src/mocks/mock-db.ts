import { SDK_APP_ID } from "../config/api.config.ts";
import type { RawPost } from "@/lib/vtvlive-sdk/index";

import { MOCK_CATEGORIES } from "./data/categories.ts";
import { buildMockPostContent } from "./data/post-content.ts";
import { MOCK_POST_SEEDS, type MockPostSeed } from "./data/posts.ts";

/**
 * MOCK DB — các hàm truy vấn dữ liệu mock, mô phỏng xử lý phía server của Hub API.
 * Route handler trong src/app/(mock-api) chỉ đọc query rồi gọi các hàm này.
 */

/** Giới hạn mặc định của API thật khi không truyền `limit`. */
const DEFAULT_LIST_LIMIT = 100;

/** Bổ sung các trường mà API danh sách luôn trả kèm. */
function toListItem(seed: MockPostSeed): RawPost {
  const category = MOCK_CATEGORIES.find((item) => item.id === seed.category_id);
  return { ...seed, desc: null, image: null, category };
}

/** Cắt một mảng theo `limit` và `page` (từ 1) như API phân trang. */
export function paginate<T>(items: T[], limit: number | undefined, page = 1): T[] {
  if (limit === undefined) return items;
  const start = (Math.max(page, 1) - 1) * limit;
  return items.slice(start, start + limit);
}

/** Danh sách bài, lọc theo chuyên mục (nếu có), lấy trang `page` (từ 1) gồm `limit` bài. */
export function findPosts(
  categoryId?: number,
  limit: number = DEFAULT_LIST_LIMIT,
  page = 1,
): RawPost[] {
  const seeds =
    categoryId === undefined
      ? MOCK_POST_SEEDS
      : MOCK_POST_SEEDS.filter((seed) => seed.category_id === categoryId);
  return paginate(seeds, limit, page).map(toListItem);
}

/** Chi tiết một bài theo ID hoặc slug (kèm `content`). `null` nếu không có. */
export function findPostDetail(idOrSlug: string): RawPost | null {
  const seed = MOCK_POST_SEEDS.find(
    (item) => String(item.id) === idOrSlug || item.slug === idOrSlug,
  );
  if (!seed) return null;
  return {
    ...toListItem(seed),
    game_id: SDK_APP_ID,
    content: buildMockPostContent(seed.title),
    active: 1,
    meta_title: null,
    meta_desc: null,
    updated_at: seed.created_at,
  };
}

/** Bài liên quan: cùng chuyên mục, bỏ chính bài đang xem. */
export function findRelatedPosts(postId: number, limit: number): RawPost[] {
  const current = MOCK_POST_SEEDS.find((seed) => seed.id === postId);
  if (!current) return [];
  return MOCK_POST_SEEDS.filter(
    (seed) => seed.category_id === current.category_id && seed.id !== postId,
  )
    .slice(0, limit)
    .map(toListItem);
}
