import type { RawCategory } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — chuyên mục tin (theo đúng thứ tự API thật trả về).
 * Khớp `data` của GET /website-api/api/frontend/home-categories?game_id=
 * (API thật trả kèm `posts` cho từng chuyên mục; phần đó được ghép trong mock-db.ts).
 *
 * Chuyên mục đầu tiên là tab mặc định ở cả trang chủ lẫn trang /tin-tuc.
 */
export const MOCK_CATEGORIES: RawCategory[] = [
  { id: 110, title: "Hướng Dẫn", slug: "huong-dan-10" },
  { id: 111, title: "Tân Thủ", slug: "tan-thu-11" },
  { id: 108, title: "Sự Kiện - Tin Tức", slug: "su-kien-tin-tuc" },
];
