import type { Slide } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — slide/banner.
 * Khớp `data` của GET /website-api/api/frontend/slides?game_id=
 *
 * Site này hiển thị TẤT CẢ slide (không lọc theo `title`) trong slider nhỏ
 * của section Tin Tức trang chủ (NewsSection). Ảnh thiết kế 1100x562.
 * Thêm phần tử vào mảng để có nhiều slide (slider tự chạy, có chấm phân trang ở mobile).
 */
const MOCK_SLIDE_IMAGE = "/assets/mock/slides/slide-01.jpg";

export const MOCK_SLIDES: Slide[] = [
  {
    title: "Tam Quốc Quần Anh",
    image: MOCK_SLIDE_IMAGE,
    link: "https://www.facebook.com/quananhphonghoaluc",
  },
];
