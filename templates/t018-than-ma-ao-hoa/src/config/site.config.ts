/**
 * SITE CONFIG — thông tin tĩnh của site (tên game, SEO, footer, tracking, video).
 *
 * Khi dùng project này làm template cho game khác: sửa file này + `.env`
 * + nội dung trong `src/content` + asset trong `public/assets`.
 * (Các link động như fanpage, nạp thẻ, tải game... đến từ API config,
 *  xem `src/providers/SiteConfigProvider.tsx`.)
 */

/** URL gốc của site, dùng cho Open Graph. */
export const SITE_URL =
  process.env.APP_URL || "https://thanmaaohoa.vplay.vn";

export const SITE = {
  /** Tên game hiển thị và dùng làm alt text của ảnh. */
  name: "Thần Ma Ảo Hoá",
  /** Ảnh chia sẻ mạng xã hội (bản gốc gắn cứng URL trên CMS). */
  shareImage:
    "https://static-cmshub.vtvlive.vn/23/web/872c8ddacec14a9bab999263f8bb9850-thumb-T018.png",
  /** Video trailer mở trong popup khi bấm nút "xem video" ở hero. */
  trailerEmbedUrl:
    "//vod.onlive.vn/player/59595/embed?type=station&isAfreeca=false&autoPlay=true&showChat=false&mutePlay=true&szBjId=thanmaloanvu&nStationNo=181160&nBbsNo=905631&nTitleNo=59595&szCategory=00010000&szVodCategory=00010023&szPart=NORMAL&nPlaylistIdx=0&isEmbedautoPlay=true&szSysType=html5",
} as const;

/**
 * Thẻ meta mặc định. Bản gốc lấy title/description từ API config ở phía server;
 * template đặt sẵn giá trị tĩnh (giống dữ liệu thật) để trang không phụ thuộc API.
 */
export const PAGE_META = {
  title: "Thần Ma Ảo Hóa - Tự Do Định Đoạt Cách Chơi",
  description:
    "Game siêu phẩm 2024 - Trải nghiệm thế giới mở, thỏa thích bay lượn ngao du, tự do kinh doanh mua bán, xây nhà kết hôn sinh con, vào game nhận ngay 1 TỶ KIM CƯƠNG",
  shareTitle: "Thần Ma Loạn Vũ - Hóa Thần Nhập Ma Do Ta Định Đoạt",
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
    "Quyết định phát hành trò chơi điện tử G1 trên mạng số 375/QĐ-PTTH&TTĐ cấp ngày 29 tháng 08 năm 2025",
  licenseLink: "https://giayphep.abei.gov.vn/g1/131630",
  platform: "landingGame",
} as const;

/**
 * Khung thiết kế (site scale): chiều rộng khung dựng ở từng chế độ màn hình.
 * Khớp với `#transformWrapper` trong src/styles/scale-layout.css.
 * Nội dung trang được dựng bằng px cố định của bản thiết kế rồi thu/phóng bằng
 * `transform: scale(chiều rộng màn hình / chiều rộng cơ sở)` (xem ScaleLayout).
 */
export const DESIGN = {
  mobileWidth: 768,
  desktopWidth: 1920,
  wideWidth: 2560,
  /** Chiều rộng cơ sở để tính tỉ lệ scale (site này: trùng chiều rộng khung dựng). */
  scaleBase: { mobile: 768, desktop: 1920, wide: 2560 },
  /** Chiều rộng màn hình tối đa của chế độ mobile / desktop. */
  screenMax: { mobile: 768, desktop: 1920 },
} as const;
