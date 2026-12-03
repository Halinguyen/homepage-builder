/**
 * SITE CONFIG — thông tin tĩnh của site (tên game, SEO, link cố định, footer, tracking).
 *
 * Khi dùng project này làm template cho game khác: sửa file này + `.env`
 * + nội dung trong `src/content` + asset trong `public/assets`.
 * (Các link động như fanpage, tải game, QR... đến từ API config,
 *  xem `src/providers/SiteConfigProvider.tsx`.)
 */

/** URL gốc của site, dùng cho Open Graph. */
export const SITE_URL =
  process.env.APP_URL || "https://thoikhongchimong.vplay.vn";

export const SITE = {
  /** Tên game hiển thị. */
  name: "Thời Không Chi Mộng",
  /** Dòng phụ trên header mobile. */
  launchNote: "Chính thức ra mắt 21/08/2025",
  /** Ảnh chia sẻ mạng xã hội (bản gốc trỏ thẳng tới CDN của CMS). */
  shareImage:
    "https://static-cmshub.vtvlive.vn/29/web/171c0b79c93c0079c2ce2d770e3c0d8b-800x450.png",
  /** Nội dung popup khi chưa có link tải (bản gốc gắn cứng trong layout). */
  downloadNotice: "Thời Không Chi Mộng mở tải vào ngày 14/08/2025",
} as const;

/** Các link cố định mà bản gốc gắn cứng trong HTML (không lấy từ API config). */
export const STATIC_LINKS = {
  /** Trang nạp thẻ. */
  payment: "https://nap.onlive.vn/",
  /** Trang nhập giftcode. */
  giftcode: "https://giftcode.onlive.vn/",
  /** Zalo OA. */
  zalo: "https://zalo.me/vplayvn",
  /** Link tải nhanh ở header mobile của TRANG TIN (trang chủ dò theo thiết bị). */
  oneLinkDownload: "https://thoikhongchimo.onelink.me/5y6g/downloadngaymobile",
  /** Trang landing (không thuộc template này) — đích của nhãn 18+ ở hero. */
  landing: "https://thoikhongchimong.vplay.vn/landing",
  /**
   * ID YouTube của video giới thiệu mở từ nút play ở banner trang tin (giống bản gốc).
   * Trang chủ lấy ID từ API config (`ID_VIDEO_YOUTUBE`).
   */
  newsPageIntroYoutubeId: "QH02Q3pSR30",
} as const;

/** Thẻ meta cho từng trang (giữ nguyên nội dung từ các file .cshtml gốc). */
export const PAGE_META = {
  home: {
    title: "Thời Không Chi Mộng | Nhập Vai Chấn Động - Thỏa Mộng Game Mơ",
    description: "Thời Không Chi Mộng | Nhập Vai Chấn Động - Thỏa Mộng Game Mơ",
    keywords: "Thời Không Chi Mộng | Nhập Vai Chấn Động - Thỏa Mộng Game Mơ",
  },
  news: {
    title: "Tin tức | Thời Không Chi Mộng",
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
    "Quyết định phát hành trò chơi điện tử G1 trên mạng số 108/QĐ-PTTH&TTĐT cấp ngày 09 tháng 04 năm 2025",
  licenseLink: "https://giayphep.abei.gov.vn/g1/75330",
  platform: "landingGame",
} as const;
