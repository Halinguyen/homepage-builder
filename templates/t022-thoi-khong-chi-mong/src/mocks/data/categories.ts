import type { RawCategory } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — chuyên mục tin.
 * Khớp `data` của GET /website-api/api/frontend/categories?game_id=
 * Mỗi chuyên mục là một tab ở trang chủ và ở trang /tin-tuc (slug dùng trong đường dẫn /tin-tuc/danh-muc/{slug}).
 */
export const MOCK_CATEGORIES: RawCategory[] = [
  { id: 56, title: "Tin Tức - Sự Kiện", slug: "tin-tuc---su-kien-1" },
  { id: 57, title: "Hướng Dẫn", slug: "huong-dan-5" },
  { id: 58, title: "Tân Thủ", slug: "tan-thu-5" },
  { id: 59, title: "VIP", slug: "vip-4" },
];
