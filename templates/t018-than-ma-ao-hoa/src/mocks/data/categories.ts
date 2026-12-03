import type { RawCategory } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — chuyên mục tin.
 * API home-categories trả các chuyên mục này kèm vài bài mới nhất
 * (phần `posts` được ghép trong src/mocks/mock-db.ts).
 * Thứ tự mảng = thứ tự tab ở khối tin trang chủ.
 */
export const MOCK_CATEGORIES: Pick<RawCategory, "id" | "title" | "slug">[] = [
  { id: 42, title: "Tin tức - Sự kiện", slug: "tin-tuc-su-kien-5" },
  { id: 43, title: "Hướng dẫn Tân Thủ", slug: "huong-dan-tan-thu" },
  { id: 50, title: "Đặc quyền Vip", slug: "dac-quyen-vip-2" },
];
