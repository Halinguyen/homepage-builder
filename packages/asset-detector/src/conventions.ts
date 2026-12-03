/**
 * Quy ước lấy từ templates/STANDARD.md. Detector dựa vào quy ước trước, chỉ rơi xuống toạ độ khi quy ước không trả lời được.
 * Khi STANDARD đổi, sửa ở đây (một chỗ duy nhất).
 */

/** STANDARD 2.1 (danh sách đóng) + Phụ lục A. */
export const STANDARD_SECTIONS = [
  'hero',
  'announcement',
  'news',
  'characters',
  'features',
  'ranking',
  'gallery',
  'news-banner',
  'news-list',
  'news-detail',
  'ranking-banner',
] as const;

/** STANDARD 7: tiền tố tên file -> vai trò. */
export const ROLE_PREFIXES = ['bg', 'btn', 'icon', 'img', 'title', 'text', 'logo', 'badge', 'frame', 'line', 'decor', 'effect'] as const;

/** STANDARD 7: tên file cố định trong thư mục `character-0N/`. */
export const CHARACTER_ROLES = ['art', 'thumb', 'thumb-active', 'name', 'faction', 'info', 'skill', 'anim'] as const;

/** Thư mục ảnh theo trang: `images/{page}/...` (STANDARD 7). */
export const PAGE_FOLDERS: Record<string, string> = { home: 'home', news: 'news', ranking: 'ranking' };

export const MIME_BY_EXT: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
  svg: 'image/svg+xml',
  ico: 'image/x-icon',
  mp4: 'video/mp4',
  webm: 'video/webm',
  ttf: 'font/ttf',
  otf: 'font/otf',
  woff: 'font/woff',
  woff2: 'font/woff2',
};

/** Ảnh có cạnh lớn nhất không quá ngưỡng này (px gốc) được coi là icon nếu tên file không nói gì khác. */
export const ICON_MAX_PX = 64;

/**
 * Dữ liệu động từ API (docs/architecture/live-edit.md, mục "Dữ liệu từ API"):
 * - ảnh trên CDN của Hub CMS không bao giờ là slot;
 * - ảnh dự phòng khi API trống/lỗi vẫn là slot nhưng gắn `role: 'fallback'`: tên `*-default` hoặc hằng `FALLBACK_*`.
 */
export const HUB_CDN_HOSTS = ['static-cmshub.vtvlive.vn'] as const;

export function isHubCdnUrl(raw: string): boolean {
  try {
    const u = new URL(raw, 'http://local.invalid');
    // Ảnh tối ưu của Next: `/_next/image?url=https%3A%2F%2Fstatic-cmshub...`
    const inner = u.pathname === '/_next/image' ? u.searchParams.get('url') : null;
    if (inner) return isHubCdnUrl(inner);
    const host = u.hostname.toLowerCase();
    return HUB_CDN_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

/** Tên file (stem, đã bỏ `--pc`/`--mb`) của ảnh dự phòng: `img-slide-default`, `bg-news-default`. */
export const FALLBACK_STEM = /(^|-)default$/;
/** Hằng trỏ tới ảnh dự phòng: `const FALLBACK_QR = "/assets/..."`. */
export const FALLBACK_CONST = /^FALLBACK_[A-Z0-9_]*$/;
