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
 *        - API_MODE = "real": fetch tới host thật theo SDK_ENV.
 *
 * Ghi chú về bản gốc: site gốc (ASP.NET MVC) gọi các API này từ SERVER trong
 * `HomeController.cs` rồi render sẵn HTML. Template gọi cùng các endpoint đó
 * từ trình duyệt qua SDK, cho thống nhất với các template khác.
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

/** ID game trên CMS Hub — mọi request đều gửi kèm `game_id` / `gameId`. */
export const SDK_APP_ID = Number(process.env.GAMEHUBID || 29);

/**
 * Hub CMS của môi trường triển khai (env HUB_API_URL, vd https://dev.vplay.vn/website-api). Để trống = SDK dùng host mặc định theo
 * SDK_ENV. Chỉ có tác dụng khi API_MODE = "real".
 */
export const HUB_API_URL: string = (process.env.HUB_API_URL ?? "").trim().replace(/\/+$/, "");

/** Client ID công khai của ứng dụng. */
export const SDK_CLIENT_ID =
  process.env.NEXT_PUBLIC_SDK_CLIENT_ID ?? "0cfe3f835b054b50";

/** Bật log request/response của SDK. */
export const SDK_DEBUG = process.env.NEXT_PUBLIC_SDK_DEBUG === "true";

/*
 * Host API thật theo từng môi trường nằm trong SDK:
 *   src/lib/vtvlive-sdk/index.ts -> DEFAULT_ENVIRONMENTS
 * Host mock = origin của chính site, xem src/lib/sdk-client.ts.
 */

/** Số bản ghi tối đa cho từng lời gọi (giữ nguyên theo HomeController.cs). */
export const API_LIMITS = {
  /** Tin hiển thị ở mỗi tab trên trang chủ. */
  homeNewsPerTab: 4,
  /** Tin mỗi chuyên mục ở trang danh sách /tin-tuc. */
  newsListPerCategory: 100,
  /** Số bài liên quan nạp cho mục "Tin khác" ở trang chi tiết. */
  newsDetailRelated: 5,
  /** Số dòng mỗi bảng xếp hạng. */
  rankingRows: 100,
} as const;

/**
 * Bật/tắt khối "Tin khác" ở trang chi tiết tin.
 * Mặc định TẮT để giống bản live: code gốc có khối này nhưng trên live nó không bao giờ hiện.
 * Đặt `true` nếu site mới cần hiện; khi tắt, template cũng không gọi API bài liên quan.
 */
export const IS_RELATED_POSTS_ENABLED = false;
