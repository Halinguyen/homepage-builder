import type { RawCategory } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — chuyên mục tin.
 * Khớp `data` của GET /website-api/api/frontend/categories?game_id=
 * `slug` cũng là đoạn cuối URL chọn tab ở trang danh sách tin: /tin-tuc/danh-muc/{slug}.
 */
export const MOCK_CATEGORIES: RawCategory[] = [
  { id: 63, title: "Tin Tức", slug: "tin-tuc-7" },
  { id: 64, title: "Sự Kiện", slug: "su-kien-4" },
  { id: 65, title: "Hướng Dẫn", slug: "huong-dan-6" },
];
