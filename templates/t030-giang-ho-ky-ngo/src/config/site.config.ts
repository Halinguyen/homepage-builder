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
  process.env.APP_URL || "https://gianghokyngo.vplay.vn";

export const SITE = {
  /** Tên game hiển thị. */
  name: "Giang Hồ Kỳ Ngộ",
  /** Dòng phụ trên header mobile. */
  launchNote: "Chính Thức Ra Mắt 10h 13/05/2026",
  /** Link tải nhanh (OneLink) ở header mobile — bản gốc gắn cứng trong HTML. */
  oneLinkDownloadUrl:
    "https://gianghokyngo.onelink.me/wvea/QRhomeandlanding?af_qr=c",
  /** Ảnh chia sẻ mạng xã hội (đường dẫn giữ theo bản gốc). */
  shareImage: "/assets/images/common/img-share.jpg",
} as const;

/** Thẻ meta cho từng trang (giữ nguyên nội dung từ các file .cshtml gốc). */
export const PAGE_META = {
  home: {
    title: "Giang Hồ Kỳ Ngộ",
    description:
      "Trải nghiệm Giang Hồ Kỳ Ngộ - Siêu phẩm game kiếm hiệp đỉnh cao 2026. Hữu duyên gặp gỡ - Xưng bá võ lâm.",
    keywords:
      "Giang Hồ Kỳ Ngộ, giang ho ky ngo, game kiem hiep, game nhap vai, vplay",
    hiddenHeading: "Giang Hồ Kỳ Ngộ - Đỉnh Cao Game Kiếm Hiệp",
  },
  newsList: {
    title: "Danh Sách Tin Tức - Giang Hồ Kỳ Ngộ",
    description:
      "Tổng hợp danh sách tin tức, sự kiện và hướng dẫn mới nhất từ Giang Hồ Kỳ Ngộ.",
    keywords: "Giang Hồ Kỳ Ngộ, danh sách tin tức, sự kiện game, vplay",
    hiddenHeading: "Danh Sách Tin Tức & Sự Kiện - Giang Hồ Kỳ Ngộ",
  },
  newsDetail: {
    title: "Chi Tiết Tin Tức - Giang Hồ Kỳ Ngộ",
    description:
      "Xem chi tiết tin tức, sự kiện và cẩm nang mới nhất từ Giang Hồ Kỳ Ngộ.",
    keywords: "Giang Hồ Kỳ Ngộ, tin tức, sự kiện game, vplay",
    hiddenHeading: "Tin Tức & Sự Kiện - Giang Hồ Kỳ Ngộ",
    /** Hậu tố title khi đã nạp xong bài viết. */
    titleSuffix: " - Giang Hồ Kỳ Ngộ",
    fallbackDescription: "Xem chi tiết tin tức từ Giang Hồ Kỳ Ngộ",
  },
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
    "Quyết định phát hành trò chơi điện tử G1 trên mạng số 85/QĐ-PTTH&TTĐT cấp ngày 13 tháng 02 năm 2026",
  licenseLink: "https://giayphep.abei.gov.vn/g1/131881",
  platform: "landingGame",
} as const;
