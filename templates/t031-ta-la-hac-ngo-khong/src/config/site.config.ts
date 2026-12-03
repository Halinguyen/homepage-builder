/**
 * SITE CONFIG — thông tin tĩnh của site (tên game, SEO, footer, tracking).
 *
 * Khi dùng project này làm template cho game khác: sửa file này + `.env`
 * + nội dung trong `src/content` + asset trong `public/assets`.
 * (Các link động như fanpage, nạp thẻ, tải game... đến từ API config,
 *  xem `src/providers/SiteConfigProvider.tsx`.)
 */

/** URL gốc của site, dùng cho Open Graph. */
export const SITE_URL =
  process.env.APP_URL || "https://talahacngokhong.vplay.vn";

export const SITE = {
  /** Tên game hiển thị (cũng là title của mọi trang, giống bản gốc). */
  name: "Ta Là Hắc Ngộ Không",
  /** Dòng phụ trên header mobile. */
  launchNote: "Chính Thức Ra Mắt 14/10/2026",
  /** Ảnh chia sẻ mạng xã hội (bản gốc lấy từ CDN, template dùng bản local). */
  shareImage: "/assets/images/common/img-share.webp",
  /** Tiêu đề iframe video trailer. */
  trailerTitle: "Hắc Ngộ Không - Trailer",
} as const;

/** Thẻ meta mặc định (bản gốc: `Views/_ViewStart.cshtml` + `_Layout.cshtml`). */
export const PAGE_META = {
  title: SITE.name,
  description:
    "Hắc Ngộ Không - Tựa game tiên hiệp hành động đỉnh cao 2026. Hóa thân thành Tề Thiên Đại Thánh phiên bản hắc ám, xưng bá tam giới, chinh phục giang hồ. Tải ngay - Trải nghiệm miễn phí!",
} as const;

/** Google Tag Manager ID. Rỗng = không nhúng. */
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? "";

/**
 * Widget footer dùng chung của Vplay (script ngoài tự render vào thẻ
 * `<div data-vplay-widget="footer">`). Các thuộc tính data-* giữ nguyên bản gốc.
 */
export const VPLAY_FOOTER = {
  enabled: process.env.NEXT_PUBLIC_VPLAY_FOOTER_ENABLED !== "false",
  loaderSrc: "https://website-assets-cdn.vtvlive.vn/sdk-web-vplay/loader.min.js",
  locale: "vi",
  licenseNumber:
    "Quyết định phát hành trò chơi điện tử G1 trên mạng số 538/QĐ-PTTH&TTĐT cấp ngày 20 tháng 8 năm 2026",
  licenseLink: "https://giayphep.abei.gov.vn/g1/132316",
  platform: "landingGame",
} as const;
