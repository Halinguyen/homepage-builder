/**
 * SITE CONFIG — thông tin tĩnh của site (tên game, SEO, footer, tracking, hệ co giãn).
 *
 * Khi dùng project này làm template cho game khác: sửa file này + `.env`
 * + nội dung trong `src/content` + asset trong `public/assets`.
 * (Các link động như fanpage, nạp thẻ, tải game... đến từ API config,
 *  xem `src/providers/SiteConfigProvider.tsx`.)
 */

/** URL gốc của site, dùng cho Open Graph. */
export const SITE_URL =
  process.env.APP_URL || "https://tamquocquananh.vplay.vn";

export const SITE = {
  /** Tên game hiển thị. */
  name: "Tam Quốc Quần Anh",
  /** Link "Chơi ngay" trong khung tải game (bản gốc gắn cứng trong Banner-page.tsx). */
  playGameUrl: "https://tamquocquananh.vplay.vn/play-game",
  /** Kênh YouTube ở menu nổi (bản gốc gắn cứng trong Float.tsx). */
  youtubeChannelUrl: "https://www.youtube.com/@quananhphonghoalucvplay",
  /** Ảnh chia sẻ mạng xã hội (bản gốc trỏ thẳng CDN trong index.html). */
  shareImage:
    "https://static-cmshub.vtvlive.vn/31/web/fef713929807b115eaaf2b99e8c927aa-19.8-thumnail.jpg",
} as const;

/** Thẻ meta chung cho mọi trang (bản gốc là SPA, chỉ có một bộ meta trong index.html). */
export const PAGE_META = {
  title: "Tam Quốc Quần Anh | Tam Quốc Khởi Tranh",
  description:
    "Tam Quốc Quần Anh, Chiến Sự Khởi Tranh - Nhận ngàn vé quay, chiêu mộ ngay võ tướng. Tải ngay!",
  ogDescription:
    "Tam Quốc Quần Anh, Chiến Sự Khởi Tranh - Nhận ngàn vé quay, chiêu mộ ngay võ tướng. Tải ngay !",
} as const;

/**
 * HỆ CO GIÃN (xem src/components/layout/ScaleLayout.tsx và src/styles/scale-layout.css).
 *
 * Bản gốc KHÔNG dùng vw. Mọi kích thước viết bằng px trên khung thiết kế cố định,
 * rồi cả trang được phóng/thu bằng `transform: scale(chiều rộng màn hình / chiều rộng cơ sở)`:
 *   màn hình <= 768px          -> khung thiết kế 768px  (bố cục mobile)
 *   769px .. 1920px            -> khung thiết kế 1920px (bố cục desktop)
 *   > 1920px                   -> khung 2560px (bố cục desktop, nội dung nhỏ lại)
 */
export const DESIGN = {
  mobileWidth: 768,
  desktopWidth: 1920,
  wideWidth: 2560,
  /** Chiều rộng cơ sở để tính tỉ lệ scale (khung 1920 chia đúng 1920). */
  scaleBase: { mobile: 768, desktop: 1920, wide: 2560 },
  /** Chiều rộng màn hình tối đa của chế độ mobile / desktop. */
  screenMax: { mobile: 768, desktop: 1920 },
} as const;

/** Màn hình rộng hơn mốc này mới bật tự hít (snap) về đầu section khi cuộn. */
export const SECTION_SNAP_MIN_WIDTH = 1450;

/** Google Tag Manager ID. Rỗng = không nhúng. */
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? "";

/**
 * Widget footer dùng chung của Vplay (script ngoài tự render vào thẻ
 * `<div data-vplay-widget="footer">`). Các thuộc tính data-* giữ nguyên bản gốc.
 */
export const VPLAY_FOOTER = {
  enabled: process.env.NEXT_PUBLIC_VPLAY_FOOTER_ENABLED !== "false",
  loaderSrc: "https://website-assets-cdn.vtvlive.vn/sdk-web-vplay/loader.min.js",
  licenseNumber:
    "Quyết định phát hành trò chơi điện tử G1 trên mạng số 350/QĐ-PTTH&TTĐT cấp ngày 16 tháng 06 năm 2026",
  licenseLink: "https://giayphep.abei.gov.vn/g1/132165",
  platform: "landingGame",
} as const;
