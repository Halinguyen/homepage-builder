/**
 * Chạy TRONG trình duyệt (page.evaluate). Không được tham chiếu gì ngoài hàm này: Playwright gửi `fn.toString()`.
 * Thu thập mọi nguồn hiển thị asset + hình học, kèm section/block theo DOM để làm ground truth đánh giá gom nhóm dọc.
 */
export interface PageItem {
  url: string;
  via: 'img' | 'video' | 'poster' | 'background' | 'pseudo-background' | 'iframe' | 'svg';
  top: number;
  left: number;
  width: number;
  height: number;
  visible: boolean;
  fixed: boolean;
  domSection: string | null;
  domBlock: string | null;
  /** Đường dẫn DOM rút gọn để debug. */
  path: string;
  /** Giá trị `data-api-source` của phần tử bọc gần nhất (nội dung render từ API), null nếu không có. */
  apiSource?: string | null;
  /** Phần tử (hoặc phần tử bọc) có `data-api-fallback`: ảnh dự phòng khi API trống/lỗi. */
  apiFallback?: boolean;
}

export interface PageBand {
  top: number;
  height: number;
  width: number;
  tag: string;
  domSection: string | null;
}

export interface PageColor {
  value: string;
  prop: 'color' | 'background-color' | 'border-color';
  domSection: string | null;
  area: number;
}

export interface PageCapture {
  viewport: { width: number; height: number };
  scrollHeight: number;
  items: PageItem[];
  /** Khối rộng gần hết màn hình, cao đáng kể, không fixed: ứng viên ranh giới section khi không có data-section. */
  bands: PageBand[];
  sections: { name: string; top: number; height: number; visible: boolean }[];
  colors: PageColor[];
}

export function collectInPage(): PageCapture {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const sy = window.scrollY;
  const items: PageItem[] = [];
  const bands: PageBand[] = [];
  const colors: PageColor[] = [];

  const isFixed = (el: Element): boolean => {
    for (let e: Element | null = el; e && e !== document.body; e = e.parentElement) {
      const p = getComputedStyle(e).position;
      if (p === 'fixed' || p === 'sticky') return true;
    }
    return false;
  };
  const shortPath = (el: Element): string => {
    const out: string[] = [];
    for (let e: Element | null = el; e && e !== document.body && out.length < 5; e = e.parentElement) {
      const cls = typeof e.className === 'string' && e.className ? `.${e.className.trim().split(/\s+/)[0]}` : '';
      out.unshift(e.tagName.toLowerCase() + (e.id ? `#${e.id}` : cls));
    }
    return out.join('>');
  };
  const urlsInBg = (bg: string): string[] => [...bg.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map((m) => m[1]!);
  const toRgbHex = (c: string): string | null => {
    const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(c);
    if (!m) return null;
    const a = m[4] === undefined ? 1 : parseFloat(m[4]);
    if (a === 0) return null;
    const h = (n: string) => (+n).toString(16).padStart(2, '0');
    return `#${h(m[1]!)}${h(m[2]!)}${h(m[3]!)}${a < 1 ? Math.round(a * 255).toString(16).padStart(2, '0') : ''}`;
  };

  /**
   * Rect sau khi cắt theo mọi ancestor có overflow khác `visible` (vùng cuộn, section `overflow-hidden`).
   * Không cắt thì phần tử đang animation (lá rơi) hay hàng trong danh sách cuộn bị tính sang section bên cạnh.
   */
  const scrolls = (v: string) => v === 'auto' || v === 'scroll';
  /** Scroller cấp trang: site cuộn trong một container cao bằng viewport thay vì cuộn window. */
  const isPageScroller = (e: Element) => {
    const s = getComputedStyle(e);
    return scrolls(s.overflowY) && e.scrollHeight > e.clientHeight * 1.5 && e.clientHeight >= vh * 0.9;
  };
  const clippedRect = (el: Element): { top: number; left: number; right: number; bottom: number } => {
    const r = el.getBoundingClientRect();
    let top = r.top;
    let left = r.left;
    let right = r.right;
    let bottom = r.bottom;
    for (let e = el.parentElement; e && e !== document.documentElement; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      if (isPageScroller(e)) continue;
      const pr = e.getBoundingClientRect();
      const box = {
        top: s.overflowY === 'visible' ? top : Math.max(top, pr.top),
        bottom: s.overflowY === 'visible' ? bottom : Math.min(bottom, pr.bottom),
        left: s.overflowX === 'visible' ? left : Math.max(left, pr.left),
        right: s.overflowX === 'visible' ? right : Math.min(right, pr.right),
      };
      const empty = box.bottom <= box.top || box.right <= box.left;
      if (empty && (scrolls(s.overflowY) || scrolls(s.overflowX))) {
        // Nằm trong vùng cuộn nhưng ngoài phần đang thấy: vẫn thuộc vùng đó -> ghim vào khung vùng cuộn
        ({ top, bottom, left, right } = { top: pr.top, bottom: pr.bottom, left: pr.left, right: pr.right });
      } else {
        ({ top, bottom, left, right } = box);
      }
      if (s.position === 'fixed') break;
    }
    return { top, left, right: Math.max(left, right), bottom: Math.max(top, bottom) };
  };

  const push = (el: Element, url: string, via: PageItem['via']) => {
    if (!url || url.startsWith('data:')) return;
    const c = clippedRect(el);
    const r = { top: c.top, left: c.left, width: c.right - c.left, height: c.bottom - c.top };
    const cs = getComputedStyle(el);
    const visible = r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0;
    items.push({
      url,
      via,
      top: Math.round(r.top + sy),
      left: Math.round(r.left),
      width: Math.round(r.width),
      height: Math.round(r.height),
      visible,
      fixed: isFixed(el),
      domSection: el.closest('[data-section]')?.getAttribute('data-section') ?? null,
      domBlock: el.closest('[data-block]')?.getAttribute('data-block') ?? null,
      path: shortPath(el),
      apiSource: el.closest('[data-api-source]')?.getAttribute('data-api-source') ?? null,
      apiFallback: el.closest('[data-api-fallback]') !== null,
    });
  };

  for (const el of Array.from(document.body.querySelectorAll('*'))) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'script' || tag === 'style' || tag === 'noscript') continue;
    if (tag === 'img') push(el, (el as HTMLImageElement).currentSrc || (el as HTMLImageElement).src, 'img');
    if (tag === 'video') {
      const v = el as HTMLVideoElement;
      push(el, v.currentSrc || v.src || (v.querySelector('source') as HTMLSourceElement | null)?.src || '', 'video');
      if (v.poster) push(el, v.poster, 'poster');
    }
    if (tag === 'iframe') push(el, (el as HTMLIFrameElement).src, 'iframe');
    if (tag === 'svg' && !el.parentElement?.closest('svg')) push(el, 'inline:svg', 'svg');

    const cs = getComputedStyle(el);
    for (const u of urlsInBg(cs.backgroundImage)) push(el, u, 'background');
    for (const pseudo of ['::before', '::after'] as const) {
      const ps = getComputedStyle(el, pseudo);
      if (ps.content && ps.content !== 'none') for (const u of urlsInBg(ps.backgroundImage)) push(el, u, 'pseudo-background');
    }

    const r = el.getBoundingClientRect();
    const visible = r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden';
    if (!visible) continue;
    const domSection = el.closest('[data-section]')?.getAttribute('data-section') ?? null;
    if (r.width >= vw * 0.9 && r.height >= vh * 0.25 && !isFixed(el)) {
      bands.push({ top: Math.round(r.top + sy), height: Math.round(r.height), width: Math.round(r.width), tag: shortPath(el), domSection });
    }
    const area = Math.round(r.width * r.height);
    const hasText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent ?? '').trim().length > 0);
    if (hasText) {
      const c = toRgbHex(cs.color);
      if (c) colors.push({ value: c, prop: 'color', domSection, area });
    }
    const bgc = toRgbHex(cs.backgroundColor);
    if (bgc) colors.push({ value: bgc, prop: 'background-color', domSection, area });
    if (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none') {
      const bc = toRgbHex(cs.borderTopColor);
      if (bc) colors.push({ value: bc, prop: 'border-color', domSection, area: Math.round(r.width + r.height) });
    }
  }

  const sections = Array.from(document.querySelectorAll('[data-section]')).map((el) => {
    const r = el.getBoundingClientRect();
    return { name: el.getAttribute('data-section') ?? '', top: Math.round(r.top + sy), height: Math.round(r.height), visible: r.height > 0 };
  });

  return { viewport: { width: vw, height: vh }, scrollHeight: document.documentElement.scrollHeight, items, bands, sections, colors };
}

/** Cuộn từ trên xuống để kích hoạt lazy-load / IntersectionObserver, rồi về đầu trang. */
export async function autoScrollInPage(): Promise<void> {
  // Site có thể cuộn trong container riêng (cao bằng viewport) thay vì window: cuộn container cao nhất.
  let scroller: Element = document.scrollingElement ?? document.documentElement;
  for (const e of Array.from(document.querySelectorAll('body *'))) {
    const oy = getComputedStyle(e).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && e.clientHeight >= window.innerHeight * 0.9 && e.scrollHeight > scroller.scrollHeight) scroller = e;
  }
  const step = Math.max(200, Math.floor(window.innerHeight * 0.6));
  for (let y = 0; y < scroller.scrollHeight; y += step) {
    scroller.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 120));
  }
  scroller.scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 300));
}
