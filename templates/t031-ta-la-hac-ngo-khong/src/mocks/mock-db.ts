/** Import tương đối + đuôi .ts để `node --test` chạy được file này (xem mock-data.test.ts). */
import { SDK_APP_ID } from "../config/api.config.ts";
import type { RawCategory, RawPost } from "../lib/vtvlive-sdk/index.ts";

import { MOCK_CATEGORIES } from "./data/categories.ts";
import { buildMockPostContent } from "./data/post-content.ts";
import { MOCK_POST_SEEDS, type MockPostSeed } from "./data/posts.ts";

/**
 * MOCK DB — các hàm truy vấn dữ liệu mock, mô phỏng xử lý phía server của Hub API.
 * Route handler trong src/app/(mock-api) chỉ đọc query rồi gọi các hàm này.
 */

/** Giới hạn mặc định của API thật khi không truyền `limit`. */
const DEFAULT_LIST_LIMIT = 100;
/** Số bài API home-categories kèm theo mỗi chuyên mục. */
const HOME_CATEGORY_POSTS = 5;

/** Ảnh bìa có sẵn trong public/, gán xoay vòng theo ID bài. */
const MOCK_COVER_IMAGES = [
  "/assets/mock/posts/post-cover-01.jpg",
  "/assets/images/home/announcement/img-banner-01.png",
  "/assets/images/home/announcement/img-banner-02.png",
  "/assets/images/home/announcement/img-banner-03.png",
];

/** Bổ sung các trường mà API danh sách luôn trả kèm. */
function toListItem(seed: MockPostSeed): RawPost {
  const image = MOCK_COVER_IMAGES[seed.id % MOCK_COVER_IMAGES.length];
  return { ...seed, desc: null, image };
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

/** Chuyên mục kèm vài bài đầu của mỗi chuyên mục (API home-categories). */
export function findHomeCategories(): RawCategory[] {
  return MOCK_CATEGORIES.map((category) => ({
    ...category,
    posts: findPosts(category.id, HOME_CATEGORY_POSTS),
  }));
}

/** Chi tiết một bài theo slug hoặc ID (kèm `content` và `category`). `null` nếu không có. */
export function findPostDetail(slugOrId: string): RawPost | null {
  const seed = MOCK_POST_SEEDS.find(
    (item) => item.slug === slugOrId || String(item.id) === slugOrId,
  );
  if (!seed) return null;
  return {
    ...toListItem(seed),
    game_id: SDK_APP_ID,
    content: buildMockPostContent(seed.title),
    meta_title: null,
    meta_desc: null,
    updated_at: seed.created_at,
    category: MOCK_CATEGORIES.find((item) => item.id === seed.category_id),
  };
}
