import type { RawCategory } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — chuyên mục tin (thứ tự là thứ tự tab hiển thị).
 * Là nguồn dựng GET /website-api/api/frontend/home-categories (xem src/mocks/mock-db.ts)
 * và gắn `category` cho từng bài trong danh sách tin.
 */
export const MOCK_CATEGORIES: RawCategory[] = [
  { id: 71, title: "Tân Thủ", slug: "tan-thu-7" },
  { id: 69, title: "Tin Tức", slug: "tin-tuc-9" },
  { id: 70, title: "Sự Kiện", slug: "su-kien-5" },
];
