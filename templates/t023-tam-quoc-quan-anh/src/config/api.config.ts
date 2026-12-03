/**
 * API CONFIG — toàn bộ cấu hình kết nối dữ liệu của site.
 *
 * Đây là NƠI DUY NHẤT cần đổi khi chuyển từ mock sang API thật
 * (thực tế chỉ cần đổi biến môi trường, xem `.env` và `.env.example`).
 *
 * Luồng gọi dữ liệu:
 *   Component -> hook (src/hooks) / provider -> getSdk() (src/lib/sdk-client.ts)
 *     -> VTVLiveWebSDK (src/lib/vtvlive-sdk) -> fetch()
 *        - API_MODE = "mock": fetch tới chính origin của site, khớp các route
 *          trong src/app/(mock-api) (đường dẫn y hệt API thật).
 *        - API_MODE = "real": fetch tới host thật (vplay.vn, game-services-api.vplay.vn).
 *
 * Bản gốc (Vite + Redux) gọi các endpoint này bằng axios trong src/services/index.ts;
 * template gom về SDK dùng chung của các site Vplay, endpoint và tham số giữ nguyên.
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
export const SDK_APP_ID = Number(process.env.GAMEHUBID || 31);

/**
 * Hub CMS của môi trường triển khai (env HUB_API_URL, vd https://dev.vplay.vn/website-api). Để trống = SDK dùng host mặc định theo
 * SDK_ENV. Chỉ có tác dụng khi API_MODE = "real".
 */
export const HUB_API_URL: string = (process.env.HUB_API_URL ?? "").trim().replace(/\/+$/, "");

/** Client ID công khai của ứng dụng. */
export const SDK_CLIENT_ID =
  process.env.NEXT_PUBLIC_SDK_CLIENT_ID ?? "97158af7fd8e46f8";

/** Bật log request/response của SDK. */
export const SDK_DEBUG = process.env.NEXT_PUBLIC_SDK_DEBUG === "true";

/*
 * Host API thật theo từng môi trường nằm trong SDK:
 *   src/lib/vtvlive-sdk/index.ts -> DEFAULT_ENVIRONMENTS
 * Host mock = origin của chính site, xem src/lib/sdk-client.ts.
 */

/** Số bản ghi cho từng lời gọi / từng khối hiển thị (giữ nguyên theo bản gốc). */
export const API_LIMITS = {
  /** Tin hiển thị ở section Tin Tức trang chủ. */
  homeNews: 5,
  /** Tin nạp về ở trang danh sách /tin-tuc (phân trang phía trình duyệt). */
  newsListFetch: 10000,
  /** Số tin mỗi trang ở /tin-tuc (bản gốc: CEIL = 4). */
  newsListPageSize: 4,
  /** Tin cùng chuyên mục nạp ở trang chi tiết để dựng "Tin khác". */
  newsDetailRelatedFetch: 4,
  /** Số dòng mỗi bảng xếp hạng. */
  rankingRows: 100,
} as const;

/**
 * ID nhân vật bị ẩn khỏi bảng xếp hạng (bản gốc lọc cứng trong Rank-page.tsx).
 * Để mảng rỗng nếu game khác không cần ẩn ai.
 */
export const HIDDEN_RANKING_IDS: string[] = [
  "140738427887715",
  "140738427887758",
  "140738427887602",
  "140738427887736",
  "140738025226265",
  "140737622579787",
];
