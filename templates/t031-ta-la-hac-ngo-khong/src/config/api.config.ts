/**
 * API CONFIG — toàn bộ cấu hình kết nối dữ liệu của site.
 *
 * Đây là NƠI DUY NHẤT cần đổi khi chuyển từ mock sang API thật
 * (thực tế chỉ cần đổi biến môi trường, xem `.env` và `.env.example`).
 *
 * Luồng gọi dữ liệu:
 *   Component -> hook (src/hooks) -> getSdk() (src/lib/sdk-client.ts)
 *     -> VTVLiveWebSDK (src/lib/vtvlive-sdk) -> fetch()
 *        - API_MODE = "mock": fetch tới chính origin của site, khớp các route
 *          trong src/app/(mock-api) (đường dẫn y hệt API thật).
 *        - API_MODE = "real": fetch tới host thật trong SDK (DEFAULT_ENVIRONMENTS).
 */

export type ApiMode = "mock" | "real";
export type SdkEnvName = "dev" | "prod";

/** Chế độ dữ liệu. Mặc định "mock" để site chạy độc lập. */
export const API_MODE: ApiMode =
  process.env.NEXT_PUBLIC_API_MODE === "real" ? "real" : "mock";

/** true khi site đang dùng dữ liệu mock. */
export const IS_MOCK_API = API_MODE === "mock";

/** Môi trường API thật (chỉ có tác dụng khi API_MODE = "real"). */
export const SDK_ENV: SdkEnvName =
  process.env.NEXT_PUBLIC_SDK_ENV === "dev" ? "dev" : "prod";

/** ID game trên CMS Hub — bản gốc: VPlayApi.GameId (prod = 43, dev = 1052). */
export const SDK_APP_ID = Number(process.env.GAMEHUBID || 43);

/**
 * Hub CMS của môi trường triển khai (env HUB_API_URL, vd https://dev.vplay.vn/website-api). Để trống = SDK dùng host mặc định theo
 * SDK_ENV. Chỉ có tác dụng khi API_MODE = "real".
 */
export const HUB_API_URL: string = (process.env.HUB_API_URL ?? "").trim().replace(/\/+$/, "");

/**
 * Client ID công khai của SDK — GIÁ TRỊ GIẢ: source gốc T031 không có client id.
 * SDK bắt buộc có giá trị; template chỉ chạy với mock nên không dùng tới.
 */
export const SDK_CLIENT_ID =
  process.env.NEXT_PUBLIC_SDK_CLIENT_ID ?? "mock-client-id";

/** Mã ngôn ngữ gửi kèm mọi request Hub — bản gốc: VPlayApi.LanguageName. */
export const SDK_LANGUAGE = process.env.NEXT_PUBLIC_SDK_LANGUAGE ?? "vi";

/** Bật log request/response của SDK. */
export const SDK_DEBUG = process.env.NEXT_PUBLIC_SDK_DEBUG === "true";

/** Các hằng số phân trang / giới hạn (giữ nguyên theo controller bản gốc). */
export const API_LIMITS = {
  /** Số tin mỗi tab ở block tin trang chủ (HomeController.HomePreviewPostsPerCategory). */
  homePostsPerCategory: 4,
  /** Số bài nạp về cho trang danh sách tin rồi tự phân trang (NewsController). */
  newsListFetchLimit: 10000,
  /** Số tin mỗi trang ở trang danh sách tin (NewsController.PageSize). */
  newsPageSize: 8,
  /** Số bài cùng chuyên mục nạp về ở trang chi tiết (NewsController.RelatedPostsLimit). */
  relatedPostsFetchLimit: 4,
  /** Số bài "Tin Khác" hiển thị (NewsController.RelatedPostsShown). */
  relatedPostsShown: 3,
} as const;
