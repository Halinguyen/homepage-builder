/**
 * Giao thức postMessage giữa editor (trang cha) và script cầu nối chạy trong trang template (iframe, origin khác).
 * Hai bên luôn kiểm `event.origin` và `ns`; không bên nào chạy code nhận được qua message.
 */
export const LIVE_EDIT_NS = 'wp-live-edit';
/** 3: `BridgeSlot.groupId/groupSize` (nhóm slot đã gộp: tô sáng cả nhóm, nhãn "(nhóm ×N)"). */
export const LIVE_EDIT_VERSION = 3;

/** Đường dẫn dev proxy phục vụ script cầu nối (cùng origin với trang template). */
export const BRIDGE_PATH = '/__wp/bridge.js';

/** Cấu hình dev proxy truyền cho script cầu nối (qua query `?parent=` của URL script). */
export interface BridgeConfig {
  /** Origin của editor; message từ origin khác bị bỏ qua, message gửi đi chỉ tới origin này. */
  parentOrigin: string;
}

export interface BridgeSlot {
  key: string;
  /** Tên hiển thị (`hero 01 - Nền hero`, `/slots`); thiếu thì nhãn dùng key. */
  name?: string;
  /** Đường dẫn trong `public/` (`assets/images/home/hero/bg-hero--pc.jpg`). */
  file: string;
  kind: 'image' | 'icon' | 'video';
  /** Vai trò của slot (`/slots`); `'fallback'` = ảnh dự phòng khi API trống/lỗi, vẫn sửa được nhưng gắn nhãn. */
  role?: string | null;
  /**
   * Nhóm đã gộp chứa slot (`/slots` `mergedGroup.id`): thay ảnh một slot là thay cả nhóm, nên khi rê/chọn bridge tô sáng
   * mọi thành viên đang hiện trên trang. Thiếu/null = không thuộc nhóm.
   */
  groupId?: string | null;
  /** Số thành viên của nhóm (nhãn "(nhóm ×N)"). */
  groupSize?: number;
}

// ---- Vùng không sửa trên trang (hợp đồng marker với template, xem templates/STANDARD.md) ----

/** Widget do SDK Vplay vẽ lúc chạy (footer...): không thuộc template. */
export const THIRD_PARTY_SELECTOR = '[data-vplay-widget]';
/** Phần tử bọc nội dung render từ API: ảnh/chữ bên trong không phải slot. */
export const API_SOURCE_SELECTOR = '[data-api-source]';
/** Ảnh dự phòng khi API trống/lỗi: vẫn là slot, kể cả khi nằm trong vùng `data-api-source`. */
export const API_FALLBACK_SELECTOR = '[data-api-fallback]';
export const API_SOURCES = ['hub:config', 'hub:slides', 'hub:categories', 'hub:posts', 'ranking'] as const;
export type ApiSource = (typeof API_SOURCES)[number];

export const SLOT_ROLE_FALLBACK = 'fallback';
export const LABEL_API_HUB = 'Dữ liệu từ Hub — sửa trong CMS';
export const LABEL_API_RANKING = 'Dữ liệu xếp hạng từ API — không sửa ở đây';
export const LABEL_FALLBACK = 'Ảnh dự phòng';

interface ClosestLike {
  closest(selector: string): { getAttribute(name: string): string | null } | null;
}

/**
 * Vùng của một phần tử trên trang:
 * - `third-party`: trong widget SDK — bỏ qua hoàn toàn;
 * - `api`: trong `[data-api-source]` và không phải ảnh dự phòng — không nhận diện, chỉ hiện nhãn khi rê chuột;
 * - `template`: phần tử của template (kể cả ảnh dự phòng `[data-api-fallback]`).
 */
export function editZoneOf(el: ClosestLike): { zone: 'third-party' } | { zone: 'api'; source: string } | { zone: 'template' } {
  if (el.closest(THIRD_PARTY_SELECTOR)) return { zone: 'third-party' };
  const api = el.closest(API_SOURCE_SELECTOR);
  if (api && !el.closest(API_FALLBACK_SELECTOR)) return { zone: 'api', source: api.getAttribute('data-api-source') ?? '' };
  return { zone: 'template' };
}

/** Nhãn hiện trên vùng dữ liệu API khi rê chuột. Nguồn lạ coi như Hub. */
export const apiZoneLabel = (source: string): string => (source === 'ranking' ? LABEL_API_RANKING : LABEL_API_HUB);

/** Nhãn trên viền slot: tên hiển thị (thiếu thì khoá), thêm "(nhóm ×N)" với slot trong nhóm đã gộp, "Ảnh dự phòng" với slot `role: fallback`. */
export const slotLabel = (slot: { key: string; name?: string | null; role?: string | null; groupId?: string | null; groupSize?: number }): string => {
  let label = slot.name || slot.key;
  if (slot.groupId && slot.groupSize && slot.groupSize > 1) label += ` (nhóm ×${slot.groupSize})`;
  return slot.role === SLOT_ROLE_FALLBACK ? `${label} · ${LABEL_FALLBACK}` : label;
};

/** Ảnh trên CDN của Hub CMS: luôn là dữ liệu API, không bao giờ là slot. */
export const HUB_CDN_HOSTS = ['static-cmshub.vtvlive.vn'] as const;
export function isHubCdnUrl(raw: string, base = 'http://local.invalid'): boolean {
  try {
    const u = new URL(raw, base);
    const inner = u.pathname === '/_next/image' ? u.searchParams.get('url') : null;
    if (inner) return isHubCdnUrl(inner, base);
    const host = u.hostname.toLowerCase();
    return HUB_CDN_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

/** Editor -> trang template. */
export type ParentMessage =
  | { ns: typeof LIVE_EDIT_NS; type: 'init'; slots: BridgeSlot[]; overrides: Record<string, string>; editing: boolean; selected: string | null }
  /** Khoá slot -> URL ảnh thay thế; slot không có trong map thì trả về ảnh gốc. */
  | { ns: typeof LIVE_EDIT_NS; type: 'overrides'; overrides: Record<string, string> }
  | { ns: typeof LIVE_EDIT_NS; type: 'mode'; editing: boolean }
  | { ns: typeof LIVE_EDIT_NS; type: 'select'; key: string | null; reveal: boolean }
  /** Báo slot đang xử lý (upload/lưu) để vẽ trạng thái trên trang. */
  | { ns: typeof LIVE_EDIT_NS; type: 'busy'; keys: string[] };

/** Trang template -> editor. */
export type BridgeMessage =
  | { ns: typeof LIVE_EDIT_NS; type: 'ready'; version: number; href: string }
  | { ns: typeof LIVE_EDIT_NS; type: 'select'; key: string }
  | { ns: typeof LIVE_EDIT_NS; type: 'drop-file'; key: string; file: File }
  /** Slot có mặt trên trang hiện tại (`visible`: đang thấy ở viewport này, không bị ẩn). */
  | { ns: typeof LIVE_EDIT_NS; type: 'scan'; found: { key: string; visible: boolean }[] }
  | { ns: typeof LIVE_EDIT_NS; type: 'navigate'; href: string };

const TYPES = new Set(['ready', 'select', 'drop-file', 'scan', 'navigate', 'init', 'overrides', 'mode', 'busy']);

function isEnvelope(data: unknown): data is { ns: string; type: string } {
  return typeof data === 'object' && data !== null && (data as { ns?: unknown }).ns === LIVE_EDIT_NS && TYPES.has(String((data as { type?: unknown }).type));
}

/** Message từ trang template (kiểm hình dạng tối thiểu; origin do bên nhận kiểm). */
export function isBridgeMessage(data: unknown): data is BridgeMessage {
  if (!isEnvelope(data)) return false;
  const d = data as Record<string, unknown>;
  switch (d.type) {
    case 'ready':
      return typeof d.href === 'string' && typeof d.version === 'number';
    case 'select':
      return typeof d.key === 'string';
    case 'drop-file':
      return typeof d.key === 'string' && typeof File !== 'undefined' && d.file instanceof File;
    case 'scan':
      return Array.isArray(d.found);
    case 'navigate':
      return typeof d.href === 'string';
    default:
      return false;
  }
}

export function isParentMessage(data: unknown): data is ParentMessage {
  if (!isEnvelope(data)) return false;
  const d = data as Record<string, unknown>;
  switch (d.type) {
    case 'init':
      return Array.isArray(d.slots) && typeof d.overrides === 'object' && d.overrides !== null && typeof d.editing === 'boolean';
    case 'overrides':
      return typeof d.overrides === 'object' && d.overrides !== null;
    case 'mode':
      return typeof d.editing === 'boolean';
    case 'select':
      return d.key === null || typeof d.key === 'string';
    case 'busy':
      return Array.isArray(d.keys);
    default:
      return false;
  }
}

/**
 * URL tài nguyên trong trang -> đường dẫn trong `public/` (không có `/` đầu), hoặc null nếu không phải file của site.
 * Hiểu cả URL ảnh đã tối ưu của Next (`/_next/image?url=%2Fassets%2F...`).
 */
export function publicFileOfUrl(raw: string, pageHref: string): string | null {
  if (isHubCdnUrl(raw, pageHref)) return null;
  try {
    const page = new URL(pageHref);
    const u = new URL(raw, page);
    if (u.origin !== page.origin) return null;
    let path = u.pathname;
    if (path === '/_next/image') {
      const inner = u.searchParams.get('url');
      if (!inner) return null;
      const iu = new URL(inner, page);
      if (iu.origin !== page.origin) return null;
      path = iu.pathname;
    }
    if (path.startsWith('/_next/') || path === '/') return null;
    return decodeURIComponent(path).replace(/^\/+/, '');
  } catch {
    return null;
  }
}

/**
 * URL trong thuộc tính `srcset` (bỏ mô tả `1x`/`640w`). Theo cách trình duyệt tách: URL là chuỗi liền không khoảng trắng,
 * nên dấu phẩy BÊN TRONG URL (`data:image/png;base64,...`) không tách ứng viên; chỉ dấu phẩy cuối URL hoặc sau mô tả mới tách.
 */
export function srcsetUrls(value: string | null | undefined): string[] {
  const s = value ?? '';
  const out: string[] = [];
  const ws = (c: string | undefined) => c === ' ' || c === '\t' || c === '\n' || c === '\r' || c === '\f';
  let i = 0;
  while (i < s.length) {
    while (i < s.length && (ws(s[i]) || s[i] === ',')) i++;
    if (i >= s.length) break;
    let j = i;
    while (j < s.length && !ws(s[j])) j++;
    let url = s.slice(i, j);
    i = j;
    if (url.endsWith(',')) {
      url = url.replace(/,+$/, '');
    } else {
      // Bỏ phần mô tả tới dấu phẩy kế tiếp (ngoài ngoặc).
      let depth = 0;
      while (i < s.length) {
        const c = s[i++];
        if (c === '(') depth++;
        else if (c === ')') depth = Math.max(0, depth - 1);
        else if (c === ',' && depth === 0) break;
      }
    }
    if (url) out.push(url);
  }
  return out;
}

/** Mọi `url(...)` trong giá trị CSS `background-image`. */
export function cssUrls(value: string): string[] {
  const out: string[] = [];
  for (const m of value.matchAll(/url\(\s*(["']?)(.*?)\1\s*\)/g)) if (m[2]) out.push(m[2]);
  return out;
}
