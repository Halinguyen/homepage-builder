/**
 * VTVLive Web SDK — kiểu dữ liệu.
 *
 * Quy ước:
 *  - `Raw*`  : đúng hình dạng JSON API trả về (snake_case). Mock data cũng dùng kiểu này.
 *  - Không có tiền tố: dữ liệu đã qua parser, component sử dụng (camelCase).
 */

/* ----------------------------- Cấu hình SDK ------------------------------ */

export interface SdkOptions {
  /** ID game trên CMS Hub (bản gốc: VPlayApi.GameId). Bắt buộc. */
  appId: number;
  /** Client ID công khai của SDK. Bắt buộc. */
  clientId: string;
  /** URL callback đăng nhập (giữ để tương thích chữ ký SDK chung). Bắt buộc. */
  redirectUri: string;
  /** Ngôn ngữ nội dung (`language_name`, bản gốc: VPlayApi.LanguageName). Mặc định "vi". */
  language?: string;
  env?: "dev" | "prod";
  /** Ghi đè host Hub API (dùng để trỏ về mock). */
  hubUrl?: string;
  /** Ghi đè host Game Services API (dùng để trỏ về mock). */
  gameServicesUrl?: string;
  debug?: boolean;
}

export interface SdkConfig {
  appId: number;
  clientId: string;
  redirectUri: string;
  language: string;
  env: "dev" | "prod";
  hubUrl: string;
  gameServicesUrl: string;
  debug: boolean;
}

export interface RequestOptions {
  method?: "GET" | "POST";
  headers?: Record<string, string>;
  body?: unknown;
  params?: Record<string, string | number | undefined>;
}

/** Phong bì chung của Hub API. */
export interface HubEnvelope<T> {
  success: boolean;
  messages: string;
  statusCode: number;
  data: T;
}

/* ------------------------------- Dữ liệu thô ------------------------------ */

export interface RawCategory {
  id: number;
  game_id?: number;
  title: string;
  slug: string;
  sort?: number;
  /** Chỉ có ở API home-categories. */
  posts?: RawPost[];
}

export interface RawPost {
  id: number;
  game_id?: number;
  category_id: number;
  title: string;
  slug: string;
  image: string | null;
  desc: string | null;
  /** HTML từ CKEditor — chỉ có ở API chi tiết bài viết. */
  content?: string;
  status: number;
  status_label: string;
  meta_title?: string | null;
  meta_desc?: string | null;
  created_at: string;
  updated_at?: string;
  /** Chuỗi ngày đã định dạng sẵn từ API: "dd/MM/yyyy - HH:mm:ss". */
  published_at: string;
  category?: RawCategory;
}

/** Cấu hình site. Chỉ liệt kê các trường site này dùng; API còn trả thêm trường khác. */
export interface RawSiteConfig {
  site_name: string;
  site_logo_url: string;
  home_meta_title: string;
  home_meta_desc: string;
  home_meta_keywords: string;
  share_title: string;
  share_desc: string;
  share_thumb: string;
  web_domain?: string;
  fb_page_link: string;
  fb_group_link: string;
  tiktok_link: string;
  page_event_url: string;
  page_support_url: string;
  page_payment_url: string;
  page_giftcode_url: string;
  intro_youtube_embed_link: string;
  download_ios_link: string;
  download_android_link: string;
  download_apk_link: string;
  qrcode_img_link: string;
  link_h5: string;
  link_header_homepage: string;
  /** Link của 5 banner slider; API đặt tên key có dấu cách: "link_banner 2"... */
  link_banner: string;
  "link_banner 2": string;
  "link_banner 3": string;
  "link_banner 4": string;
  "link_banner 5": string;
  [extraKey: string]: unknown;
}

export interface RawRankingItem {
  id?: string;
  Id?: string;
  name?: string;
  Name?: string;
  server?: string;
  Server?: string;
  power?: number;
  Power?: number;
}

/* --------------------------- Dữ liệu đã chuẩn hoá -------------------------- */

export interface Category {
  id: number;
  gameId?: number;
  title: string;
  slug: string;
  posts: Post[];
}

export interface Post {
  id: number;
  gameId?: number;
  categoryId: number;
  title: string;
  slug: string;
  image: string | null;
  desc: string | null;
  content?: string;
  status: number;
  statusLabel: string;
  metaTitle?: string | null;
  metaDesc?: string | null;
  createdAt: string;
  updatedAt?: string;
  publishedAt: string;
  category?: Category;
}

export interface SiteConfig {
  siteName: string;
  siteLogoUrl: string;
  homeMetaTitle: string;
  homeMetaDesc: string;
  homeMetaKeywords: string;
  shareTitle: string;
  shareDesc: string;
  shareThumb: string;
  /** Địa chỉ trang chủ chính thức. */
  webDomain: string;
  fbPageLink: string;
  fbGroupLink: string;
  tiktokLink: string;
  pageEventUrl: string;
  pageSupportUrl: string;
  pagePaymentUrl: string;
  pageGiftcodeUrl: string;
  introYoutubeEmbedLink: string;
  downloadIosLink: string;
  downloadAndroidLink: string;
  downloadApkLink: string;
  qrcodeImgLink: string;
  /** Link "Chơi ngay" (bản H5). */
  linkH5: string;
  /** Link nút tải game trên header mobile. */
  linkHeaderHomepage: string;
  /** Link của 5 banner slider, theo đúng thứ tự slide. */
  bannerLinks: string[];
}

export interface RankingEntry {
  id: string | undefined;
  name: string | undefined;
  server: string | undefined;
  power: number | undefined;
}

export interface GetRankingParams {
  /** "user" (nhân vật) | "guild" (bang hội). */
  mode: string;
  /** "all" (toàn server) | "area" (theo cụm). */
  scope: string;
}

export interface GetPostsOptions {
  categoryId?: number;
  limit?: number;
}
