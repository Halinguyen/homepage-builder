import type { Slide } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — slide/banner.
 * Khớp `data` của GET /website-api/api/frontend/slides?game_id=
 *
 * `title` là VỊ TRÍ hiển thị do CMS quy ước:
 *   "top"    -> slider nhỏ ở section Bố Cáo (AnnouncementSection / BannerSliderBlock)
 *   "bottom" -> slider lớn ở section Đặc Sắc (FeaturesSection)
 *   khác     -> site không dùng (qrcode, logo)
 */
const MOCK_SLIDE_DIR = "/assets/mock/slides";

export const MOCK_SLIDES: Slide[] = [
  { title: "qrcode", image: "/assets/mock/config/img-qrcode.jpg", link: "#" },
  { title: "logo", image: "/assets/mock/config/site-logo.png", link: "#" },
  { title: "top", image: `${MOCK_SLIDE_DIR}/slide-01.png`, link: "#" },
  { title: "bottom", image: `${MOCK_SLIDE_DIR}/slide-02.png`, link: "#" },
  { title: "bottom", image: `${MOCK_SLIDE_DIR}/slide-03.png`, link: "#" },
  { title: "bottom", image: `${MOCK_SLIDE_DIR}/slide-04.png`, link: "#" },
  { title: "bottom", image: `${MOCK_SLIDE_DIR}/slide-05.png`, link: "#" },
  { title: "bottom", image: `${MOCK_SLIDE_DIR}/slide-06.png`, link: "#" },
  { title: "bottom", image: `${MOCK_SLIDE_DIR}/slide-07.png`, link: "#" },
];
