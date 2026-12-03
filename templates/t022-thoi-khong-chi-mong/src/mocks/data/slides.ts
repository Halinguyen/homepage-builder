import type { Slide } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — slide/banner.
 * Khớp `data` của GET /website-api/api/frontend/slides?game_id=
 *
 * Site này hiển thị TẤT CẢ slide ở slider của section Bố Cáo
 * (AnnouncementSection / BannerSliderBlock); bấm vào slide mở `link` ở tab mới.
 */
const MOCK_SLIDE_DIR = "/assets/mock/slides";

export const MOCK_SLIDES: Slide[] = [
  { title: "Open Beta", image: `${MOCK_SLIDE_DIR}/slide-01.jpg`, link: "/tin-tuc" },
  { title: "Đua Top", image: `${MOCK_SLIDE_DIR}/slide-02.jpg`, link: "/tin-tuc" },
  { title: "Hướng Dẫn Nạp", image: `${MOCK_SLIDE_DIR}/slide-03.jpg`, link: "/tin-tuc" },
];
