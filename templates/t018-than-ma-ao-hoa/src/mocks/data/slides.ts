import type { Slide } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — slide/banner của khối tin tức trang chủ.
 * Khớp `data` của GET /website-api/api/frontend/slides?game_id=
 * Ảnh vuông 1200x1200, lưu local để không phụ thuộc CDN.
 */
const MOCK_SLIDE_DIR = "/assets/mock/slides";

export const MOCK_SLIDES: Slide[] = [
  {
    title: "Chính Thức Ra Mắt",
    image: `${MOCK_SLIDE_DIR}/slide-01.png`,
    link: "https://thanmaloanvu.onelink.me/XLq4/Fanpage",
  },
  {
    title: "Slide 1",
    image: `${MOCK_SLIDE_DIR}/slide-02.png`,
    link: "https://www.facebook.com/groups/thanmaloanvu.vplay",
  },
  {
    title: "slide 2",
    image: `${MOCK_SLIDE_DIR}/slide-03.png`,
    link: "https://www.facebook.com/thanmaaohoa.vplay",
  },
];
