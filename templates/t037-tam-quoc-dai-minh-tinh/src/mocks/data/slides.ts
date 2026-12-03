import type { Slide } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — slide/banner của slider tin trang chủ.
 * Khớp `data` của GET /website-api/api/frontend/slides?game_id=
 * Site này hiển thị TẤT CẢ slide trả về (không lọc theo `title`).
 */
const MOCK_SLIDE_DIR = "/assets/mock/slides";

export const MOCK_SLIDES: Slide[] = [
  {
    title: "Slide 1",
    image: `${MOCK_SLIDE_DIR}/slide-01.jpg`,
    link: "https://tamquocdaiminhtinh.vplay.vn/",
  },
  {
    title: "Slide 2",
    image: `${MOCK_SLIDE_DIR}/slide-02.jpg`,
    link: "https://www.facebook.com/groups/tamquocdaiminhtinhvplay",
  },
];
