import type { RawCategory } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — chuyên mục tin hiển thị trên site.
 * Khớp `data` của GET /website-api/api/frontend/home-categories
 * (API thật còn kèm mảng `posts` của từng chuyên mục; mock-db tự gắn vào).
 * Chuyên mục đầu tiên là tab mặc định.
 */
export const MOCK_CATEGORIES: RawCategory[] = [
  { id: 102, title: "Tin Tức - Sự Kiện", slug: "tin-tuc-su-kien-8" },
  { id: 103, title: "Hướng Dẫn", slug: "huong-dan-9" },
  { id: 104, title: "Tân Thủ", slug: "tan-thu-10" },
  { id: 105, title: "VIP", slug: "vip-8" },
];
