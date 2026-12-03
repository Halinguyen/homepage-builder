/**
 * SITE CONFIG — thông tin tĩnh của site (tên game, SEO, link cố định, footer, tracking).
 *
 * Khi dùng project này làm template cho game khác: sửa file này + `.env`
 * + nội dung trong `src/content` + asset trong `public/assets`.
 *
 * Link của site này chia 2 loại (giữ đúng như bản gốc):
 *  - Link CỐ ĐỊNH viết sẵn trong HTML gốc  -> `STATIC_LINKS` bên dưới.
 *  - Link ĐỘNG lấy từ API config (fanpage, group, icon app) -> `<SiteLink>` /
 *    `useSiteConfig()` (xem src/providers/SiteConfigProvider.tsx).
 */

/** URL gốc của site, dùng cho Open Graph. */
export const SITE_URL =
  process.env.APP_URL || "https://metatamquoc.vplay.vn";

export const SITE = {
  /** Tên game hiển thị trên header mobile. */
  name: "MêTa Tam Quốc",
  /** Dòng phụ trên header mobile. */
  launchNote: "Open Beta 10h 26/06",
  /** Ảnh chia sẻ mạng xã hội (bản gốc trỏ thẳng tới CDN của CMS). */
  shareImage:
    "https://static-cmshub.vtvlive.vn/28/web/f60898149d8e0c628841acb22a641b7e-800x450.png",
} as const;

/** Link cố định, viết sẵn trong các file .cshtml của bản gốc. */
export const STATIC_LINKS = {
  /** Nút tải ở header mobile. */
  downloadMobile: "https://mttq.vplay.vn/cZNN/HomepageDownloadMobile",
  /** Chơi ngay trên web. */
  playNow:
    "https://metatamquoc.vplay.vn/play-game?utm_source=landingchinh&utm_medium=none&utm_campaign=organic",
  downloadAndroid: "https://mttq.vplay.vn/cZNN/HomepageAND",
  downloadIos: "https://mttq.vplay.vn/cZNN/HomepageIOS",
  downloadApk:
    "https://download-t025.vplay.vn/t025-metatamquoc/zgzz_aa1_1.0.0.54.apk",
  payment: "https://nap.onlive.vn/",
  giftcode: "https://giftcode.onlive.vn/",
  support: "https://id.vplay.vn/ho-tro/",
  /** Trang nhà phát hành (logo Vplay ở hero). */
  publisher: "https://vplay.onlive.vn/",
  /** Video giới thiệu nhúng trong popup "Xem video". */
  introVideoEmbed:
    "https://vod.onlive.vn/player/63807/embed?type=station&isAfreeca=false&autoPlay=true&showChat=false&mutePlay=true&szBjId=meta3q&nStationNo=205765&nBbsNo=1028739&nTitleNo=63807&szCategory=00010000&szVodCategory=00010023&szPart=NORMAL&nPlaylistIdx=0&isEmbedautoPlay=true&szSysType=html5",
} as const;

/** Thẻ meta. Bản gốc dùng chung title "Meta Tam Quốc" cho mọi trang. */
export const PAGE_META = {
  title: "Meta Tam Quốc",
  /** Mô tả mặc định; trang chủ cập nhật lại theo API config khi nạp xong. */
  description: "Mê Ta Tam Quốc – Game chiến thuật thẻ bài chuẩn meta!",
  logoAlt: "Meta Tam Quốc",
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
    "Quyết định phát hành trò chơi điện tử G1 trên mạng số 168/QĐ-PTTH&TTĐT cấp ngày 08 tháng 05 năm 2025",
  licenseLink: "https://giayphep.abei.gov.vn/g1/75333",
  platform: "landingGame",
} as const;
