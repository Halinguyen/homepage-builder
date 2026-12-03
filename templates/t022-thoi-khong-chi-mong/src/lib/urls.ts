/**
 * URLS — dựng đường dẫn nội bộ và kiểm tra URL từ nguồn ngoài (API config / CMS).
 * Mọi đường dẫn trong component phải đi qua các hàm ở đây, không viết chuỗi route tay.
 *
 * Route của site (chữ thường):
 *   /                              trang chủ
 *   /tin-tuc                       danh sách tin (chuyên mục đầu tiên)
 *   /tin-tuc/danh-muc/{slug}       danh sách tin theo chuyên mục
 *   /tin-tuc/{slug}                chi tiết tin
 * Bảng xếp hạng là section của trang chủ: `buildSectionAnchor("ranking", HOME_PATH)`.
 */

/** Trang chủ. */
export const HOME_PATH = "/";

/** Trang danh sách tin (chuyên mục mặc định = chuyên mục đầu tiên). */
export const NEWS_LIST_PATH = "/tin-tuc";

/** Tiền tố đường dẫn danh sách tin theo chuyên mục: /tin-tuc/danh-muc/{slug}. */
const NEWS_CATEGORY_PREFIX = `${NEWS_LIST_PATH}/danh-muc`;

/** Scheme được phép với URL lấy từ API config. */
const SAFE_URL_PROTOCOLS = ["http:", "https:", "mailto:", "tel:"];
/** Gốc giả để phân tích URL tương đối. */
const RELATIVE_URL_BASE = "http://relative.invalid";

/**
 * Trả lại URL nếu an toàn để gắn vào `href`/`src`, ngược lại trả "#".
 * Chặn các scheme có thể chạy script như `javascript:` hoặc `data:`.
 * Chấp nhận: http(s), mailto, tel, đường dẫn tương đối, anchor "#...".
 */
export function toSafeUrl(url: string | null | undefined): string {
  if (!url) return "#";
  const trimmed = url.trim();
  try {
    const { protocol } = new URL(trimmed, RELATIVE_URL_BASE);
    return SAFE_URL_PROTOCOLS.includes(protocol) ? trimmed : "#";
  } catch {
    return "#";
  }
}

/** Đường dẫn danh sách tin theo chuyên mục: /tin-tuc/danh-muc/{slug}. */
export function buildNewsCategoryPath(slugOrId: string | number): string {
  return `${NEWS_CATEGORY_PREFIX}/${encodeURIComponent(slugOrId)}`;
}

/** Đường dẫn trang chi tiết tin: /tin-tuc/{slug} (thiếu slug thì dùng id ở vị trí slug). */
export function buildNewsDetailPath(post: {
  id: number;
  slug?: string | null;
}): string {
  return `${NEWS_LIST_PATH}/${encodeURIComponent(post.slug || post.id)}`;
}

/**
 * Anchor tới một section: `#section-{tên-section}`.
 * Truyền `path` để ghép thành link đầy đủ (vd: "/#section-ranking").
 */
export function buildSectionAnchor(section: string, path = ""): string {
  return `${path}#section-${section}`;
}

/** ID video YouTube chỉ gồm chữ, số, gạch dưới, gạch ngang. */
const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]+$/;

/**
 * URL nhúng video YouTube (tự phát, tắt tiếng, 1080p, không gợi ý video khác).
 * Trả chuỗi rỗng nếu ID không hợp lệ, để không dựng URL từ dữ liệu lạ.
 */
export function buildYoutubeEmbedUrl(videoId: string | null | undefined): string {
  if (!videoId || !YOUTUBE_ID_PATTERN.test(videoId)) return "";
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&vq=hd1080&rel=0`;
}
