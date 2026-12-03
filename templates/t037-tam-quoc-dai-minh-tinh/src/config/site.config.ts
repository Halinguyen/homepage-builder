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
  process.env.APP_URL || "https://tamquocdaiminhtinh.vplay.vn";

export const SITE = {
  /** Tên game hiển thị. */
  name: "Tam Quốc Đại Minh Tinh",
  /** Tên game tách 2 dòng trên header mobile. */
  nameLines: ["Tam Quốc", "Đại Minh Tinh"],
  /** Số tổng đài CSKH trong menu mobile (bản gốc gắn cứng). */
  supportPhoneHref: "tel:1900866666",
  /** Trang "server mới" mở từ side menu (bản gốc gắn cứng). */
  newServerHref: "/servermoi",
  /** Ảnh chia sẻ mạng xã hội (bản gốc trỏ tới CDN; template dùng file local). */
  shareImage: "/assets/images/common/img-share.png",
} as const;

/**
 * Khung thiết kế (site scale): chiều rộng khung dựng ở từng chế độ màn hình.
 * Khớp với `#transformWrapper` trong src/styles/scale-layout.css.
 */
export const DESIGN = {
  mobileWidth: 768,
  desktopWidth: 1920,
  wideWidth: 2560,
  /** Chiều rộng cơ sở để tính tỉ lệ scale (số của bản gốc; 1912 ≈ 1920 trừ thanh cuộn). */
  scaleBase: { mobile: 768, desktop: 1912, wide: 2560 },
  /** Chiều rộng màn hình tối đa của chế độ mobile / desktop. */
  screenMax: { mobile: 768, desktop: 1920 },
} as const;

/** Thẻ meta dùng chung cho mọi trang (giữ nguyên nội dung từ `index.html` gốc). */
export const PAGE_META = {
  title: "Tam Quốc Đại Minh Tinh - Game Tam Quốc Hot Nhất 2026",
  description:
    "Ngàn vé chiêu mộ - Minh Tinh về đội - Tuyệt đỉnh chiến thuật, Game thẻ Tam Quốc cùng Lữ Bố Chi Pu và Đổng Trác Đàm Vĩnh Hưng đang đợi bạn ở S1! Gia nhập ngay!",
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
  licenseNumber:
    "Quyết định phát hành trò chơi điện tử G1 trên mạng số 650/QĐ-PTTH&TTĐT cấp ngày 30 tháng 9 năm 2026",
  licenseLink: "https://giayphep.abei.gov.vn/g1/132406",
  platform: "landingGame",
} as const;
