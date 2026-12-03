import type { RawCategory } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — chuyên mục tin.
 * Khớp `data` của GET /website-api/api/frontend/categories?game_id=
 * ID phải trùng với NEWS_CATEGORY_IDS trong src/config/api.config.ts.
 */
export const MOCK_CATEGORIES: RawCategory[] = [
  { id: 93, title: "Tin Tức", slug: "tin-tuc-12" },
  { id: 94, title: "Sự Kiện", slug: "su-kien-6" },
  { id: 95, title: "Hướng Dẫn", slug: "huong-dan-8" },
];
