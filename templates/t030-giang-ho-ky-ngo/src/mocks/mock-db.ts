/** Import tương đối + đuôi .ts để `node --test` chạy được file này (xem mock-data.test.ts). */
import { SDK_APP_ID } from "../config/api.config.ts";
import type { RawPost } from "../lib/vtvlive-sdk/index.ts";

import { MOCK_CATEGORIES } from "./data/categories.ts";
import { buildMockPostContent } from "./data/post-content.ts";
import { MOCK_POST_SEEDS, type MockPostSeed } from "./data/posts.ts";

/**
 * MOCK DB — các hàm truy vấn dữ liệu mock, mô phỏng xử lý phía server của Hub API.
 * Route handler trong src/app/(mock-api) chỉ đọc query rồi gọi các hàm này.
 */

/** Giới hạn mặc định của API thật khi không truyền `limit`. */
const DEFAULT_LIST_LIMIT = 100;

/** Ảnh bìa có sẵn trong public/, gán xoay vòng theo ID bài. */
const MOCK_COVER_IMAGES = [
  "/assets/mock/posts/post-cover-01.jpg",
  "/assets/mock/slides/slide-02.png",
  "/assets/mock/slides/slide-03.png",
  "/assets/mock/slides/slide-04.png",
];

/** Bổ sung các trường mà API danh sách luôn trả kèm. */
function toListItem(seed: MockPostSeed): RawPost {
  const category = MOCK_CATEGORIES.find((item) => item.id === seed.category_id);
  const image = MOCK_COVER_IMAGES[seed.id % MOCK_COVER_IMAGES.length];
  return { ...seed, desc: null, image, category };
}

/**
 * Danh sách bài, lọc theo chuyên mục (nếu có), phân trang theo `page` (bắt đầu từ 1,
 * mặc định 1) với `limit` bài mỗi trang.
 */
export function findPosts(
  categoryId?: number,
  limit?: number,
  page?: number,
): RawPost[] {
  const seeds =
    categoryId === undefined
      ? MOCK_POST_SEEDS
      : MOCK_POST_SEEDS.filter((seed) => seed.category_id === categoryId);
  const pageSize = limit ?? DEFAULT_LIST_LIMIT;
  const offset = (Math.max(page ?? 1, 1) - 1) * pageSize;
  return seeds.slice(offset, offset + pageSize).map(toListItem);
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
