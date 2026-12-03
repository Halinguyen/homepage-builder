/**
 * Script cầu nối, chạy TRONG trang template (iframe của editor). Dev proxy hoặc preview runtime chèn script này vào HTML:
 * `<script type="module" src="/__wp/bridge.js?parent=<origin editor>">`.
 * - Tìm phần tử hiển thị ảnh/video của slot (img, picture/source, video, poster, background-image), kể cả URL `/_next/image`.
 * - Chế độ "Chọn ảnh": rê chuột thì viền phần tử, bấm để chọn (giữ Alt để bấm như bình thường). Thả file từ máy lên ảnh
 *   để thay (ở cả hai chế độ).
 * - Hiển thị ảnh thay ngay trên trang, không sửa source:
 *   - img/source/video: đổi thuộc tính, ghi nhớ giá trị gốc để trả lại; trang tự đổi thuộc tính thì nhường cho trang.
 *   - background: một stylesheet riêng (`!important`), tắt tạm khi quét để đọc ảnh gốc theo media query hiện tại.
 * Mỗi lần quét tính lại từ trạng thái thật của trang, nên slider/tab đổi ảnh hoặc đổi khung hình (pc/mb) vẫn đúng slot.
 * Bỏ qua widget SDK (`[data-vplay-widget]`) và nội dung render từ API (`[data-api-source]`, trừ ảnh dự phòng
 * `[data-api-fallback]`): rê chuột lên vùng API chỉ hiện nhãn "Dữ liệu từ Hub — sửa trong CMS", không chọn/thả được.
 * Chỉ nói chuyện với origin editor; không chạy code nhận được qua message.
 */
import {
  API_SOURCE_SELECTOR,
  apiZoneLabel,
  cssUrls,
  editZoneOf,
  isParentMessage,
  LIVE_EDIT_NS,
  LIVE_EDIT_VERSION,
  publicFileOfUrl,
  slotLabel,
  srcsetUrls,
  type BridgeMessage,
  type BridgeSlot,
} from './protocol.js';

type MediaType = 'img' | 'video' | 'poster' | 'bg';
interface Candidate {
  el: HTMLElement;
  key: string;
  type: MediaType;
  /** URL gốc trong `background-image` (để thay đúng lớp ảnh). */
  rawUrl: string;
}
type Outgoing = BridgeMessage extends infer T ? (T extends BridgeMessage ? Omit<T, 'ns'> : never) : never;

declare global {
  interface Window {
    __WP_LIVE_EDIT_LOADED__?: boolean;
  }
}

const parentOrigin = (() => {
  try {
    const p = new URL(import.meta.url).searchParams.get('parent');
    return p ? new URL(p).origin : null;
  } catch {
    return null;
  }
})();

if (parentOrigin && window.parent !== window && !window.__WP_LIVE_EDIT_LOADED__) {
  window.__WP_LIVE_EDIT_LOADED__ = true;
  start(parentOrigin);
}

function start(parentOrigin: string): void {
  const slotsByFile = new Map<string, BridgeSlot>();
  let overrides = new Map<string, string>();
  /** URL ảnh thay (tuyệt đối) -> các slot dùng URL đó: nhận ra phần tử đang hiện ảnh thay. */
  let keysByOverrideUrl = new Map<string, string[]>();
  let fileByKey = new Map<string, string>();
  let slotByKey = new Map<string, BridgeSlot>();
  let editing = false;
  let selected: string | null = null;
  let busy = new Set<string>();
  let candidates: Candidate[] = [];
  let hover: Candidate | null = null;
  let dropTarget: Candidate | null = null;
  /** Vùng dữ liệu API dưới con trỏ (khi đang Chọn ảnh hoặc kéo file): chỉ để hiện nhãn, không chọn được. */
  let apiHover: HTMLElement | null = null;
  let lastFound = '';

  const post = (m: Outgoing) => window.parent.postMessage({ ns: LIVE_EDIT_NS, ...m }, parentOrigin);
  const abs = (u: string) => {
    try {
      return new URL(u, location.href).href;
    } catch {
      return u;
    }
  };

  // ---- Lớp vẽ (fixed, không nhận chuột) và stylesheet ảnh nền ----
  const layer = document.createElement('div');
  layer.setAttribute('data-wp-live-edit', '');
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
  const bgStyle = document.createElement('style');
  bgStyle.setAttribute('data-wp-live-edit', '');
  const mount = () => {
    if (!layer.isConnected) document.body.appendChild(layer);
    if (!bgStyle.isConnected) document.head.appendChild(bgStyle);
  };
  const setBgDisabled = (v: boolean) => {
    if (bgStyle.sheet) bgStyle.sheet.disabled = v;
  };

  const mkBox = (color: string, style: string) => {
    const box = document.createElement('div');
    box.style.cssText = `position:fixed;display:none;box-sizing:border-box;border:2px ${style} ${color};background:${color}14;transition:all 60ms ease-out;`;
    const tag = document.createElement('span');
    tag.style.cssText = `position:absolute;left:-2px;top:-20px;max-width:360px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:1px 6px;font:500 11px/16px ui-monospace,monospace;color:#fff;background:${color};border-radius:3px 3px 0 0;`;
    box.appendChild(tag);
    layer.appendChild(box);
    return { box, tag };
  };
  const hoverBox = mkBox('#2563eb', 'dashed');
  const selectBox = mkBox('#16a34a', 'solid');
  const dropBox = mkBox('#d97706', 'solid');
  const apiBox = mkBox('#64748b', 'dotted');
  /** Viền cho các thành viên khác của nhóm đã gộp (thay ảnh một slot = thay cả nhóm). Tạo dần, dùng lại. */
  const groupBoxes: ReturnType<typeof mkBox>[] = [];
  const MAX_GROUP_BOXES = 40;

  /** Tô sáng mọi phần tử (đang hiện) của các slot cùng nhóm với `focus`, trừ chính phần tử đó. */
  function placeGroup(focus: Candidate | null) {
    const gid = focus ? slotByKey.get(focus.key)?.groupId : null;
    let n = 0;
    if (gid) {
      for (const c of candidates) {
        if (n >= MAX_GROUP_BOXES) break;
        if (c.el === focus!.el || !c.el.isConnected || slotByKey.get(c.key)?.groupId !== gid || !isVisible(c.el)) continue;
        const b = (groupBoxes[n] ??= mkBox('#9333ea', 'dashed'));
        placeEl(b, c.el, `Cùng nhóm · ${slotLabel(slotByKey.get(c.key) ?? { key: c.key })}`);
        n++;
      }
    }
    for (let i = n; i < groupBoxes.length; i++) groupBoxes[i]!.box.style.display = 'none';
  }

  function place(b: { box: HTMLDivElement; tag: HTMLSpanElement }, c: Candidate | null, label?: string) {
    placeEl(b, c?.el ?? null, c ? (label ?? slotLabel(slotByKey.get(c.key) ?? { key: c.key })) + (busy.has(c.key) ? ' · đang xử lý…' : '') : '');
  }

  function placeEl(b: { box: HTMLDivElement; tag: HTMLSpanElement }, el: HTMLElement | null, label: string) {
    const r = el && el.isConnected ? el.getBoundingClientRect() : null;
    // Cắt theo viewport để viền của ảnh nền rất cao vẫn thấy được.
    const top = r ? Math.max(r.top, 0) : 0;
    const left = r ? Math.max(r.left, 0) : 0;
    const bottom = r ? Math.min(r.bottom, innerHeight) : 0;
    const right = r ? Math.min(r.right, innerWidth) : 0;
    if (!r || bottom <= top || right <= left) {
      b.box.style.display = 'none';
      return;
    }
    Object.assign(b.box.style, { display: 'block', top: `${top}px`, left: `${left}px`, width: `${right - left}px`, height: `${bottom - top}px` });
    b.tag.textContent = label;
    b.tag.style.top = top < 20 ? '0px' : '-20px';
  }

  let frame = 0;
  const redraw = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      place(hoverBox, editing && hover && hover.key !== selected ? hover : null);
      place(selectBox, selected ? visibleCandidateOf(selected) : null);
      place(dropBox, dropTarget, dropTarget ? `Thả để thay ${slotLabel(slotByKey.get(dropTarget.key) ?? { key: dropTarget.key })}` : undefined);
      placeEl(apiBox, apiHover, apiHover ? apiZoneLabel(apiHover.getAttribute('data-api-source') ?? '') : '');
      // Nhóm của phần tử đang thả > đang rê > đang chọn.
      placeGroup(dropTarget ?? (editing && hover ? hover : null) ?? (selected ? visibleCandidateOf(selected) : null));
    });
  };

  // ---- Nhận diện ----
  const keyOfFileUrl = (raw: string | null | undefined): string | null => {
    const file = raw ? publicFileOfUrl(raw, location.href) : null;
    return file ? (slotsByFile.get(file)?.key ?? null) : null;
  };
  /**
   * URL đang hiện -> khoá slot. URL ảnh thay có thể dùng chung cho nhiều slot (gán cùng một ảnh cho pc và mb):
   * khi đó lấy slot theo URL GỐC của phần tử (`orig`), không đoán.
   */
  const keyOfUrl = (raw: string | null | undefined, orig?: () => string | null | undefined): string | null => {
    if (!raw) return null;
    const keys = keysByOverrideUrl.get(abs(raw));
    if (keys) {
      if (keys.length === 1 || !orig) return keys[0]!;
      const k = keyOfFileUrl(orig());
      return k && keys.includes(k) ? k : keys[0]!;
    }
    return keyOfFileUrl(raw);
  };
  /** Giá trị thuộc tính của template (trước khi bridge ghi). */
  const origOf = (el: Element, name: string): string | null => {
    const rec = written.get(el)?.get(name);
    return rec ? rec.orig : el.getAttribute(name);
  };
  /** URL gốc mà `<img>` đang dùng: `<source>` đầu tiên khớp media trong `<picture>`, không có thì `srcset`/`src` của img. */
  const origImgUrl = (img: HTMLImageElement): string | null => {
    const pic = img.parentElement instanceof HTMLPictureElement ? img.parentElement : null;
    if (pic) {
      for (const s of pic.querySelectorAll('source')) {
        const media = s.getAttribute('media');
        if (!media || matchMedia(media).matches) return srcsetUrls(origOf(s, 'srcset'))[0] ?? null;
      }
    }
    return srcsetUrls(origOf(img, 'srcset'))[0] ?? origOf(img, 'src');
  };
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'LINK', 'META']);

  function collect(): Candidate[] {
    const found: Candidate[] = [];
    // Tắt stylesheet ảnh nền khi đọc để thấy ảnh gốc theo CSS/media query hiện tại.
    setBgDisabled(true);
    try {
      for (const el of document.body.querySelectorAll<HTMLElement>('*')) {
        // Widget SDK và nội dung từ API: không nhận diện, không viền, không chọn/thả, không áp ảnh thay.
        if (SKIP.has(el.tagName) || !(el instanceof HTMLElement) || layer.contains(el) || editZoneOf(el).zone !== 'template') continue;
        if (el instanceof HTMLImageElement) {
          const raw = el.currentSrc || el.getAttribute('src') || '';
          const key = keyOfUrl(raw, () => origImgUrl(el));
          if (key) found.push({ el, key, type: 'img', rawUrl: raw });
          continue;
        }
        if (el instanceof HTMLVideoElement) {
          const raw = el.currentSrc || el.getAttribute('src') || el.querySelector('source')?.getAttribute('src') || '';
          const key = keyOfUrl(raw, () => origOf(el, 'src') ?? el.querySelector('source')?.getAttribute('src'));
          if (key) found.push({ el, key, type: 'video', rawUrl: raw });
          const poster = el.getAttribute('poster');
          const pkey = keyOfUrl(poster, () => origOf(el, 'poster'));
          if (pkey) found.push({ el, key: pkey, type: 'poster', rawUrl: poster ?? '' });
          continue;
        }
        const bg = getComputedStyle(el).backgroundImage;
        if (bg && bg !== 'none') {
          for (const raw of cssUrls(bg)) {
            const key = keyOfUrl(raw);
            if (key) {
              found.push({ el, key, type: 'bg', rawUrl: raw });
              break;
            }
          }
        }
      }
    } finally {
      setBgDisabled(false);
    }
    return found;
  }

  // ---- Ghi thuộc tính có nhớ giá trị gốc ----
  /** Phần tử -> thuộc tính -> { gốc, giá trị bridge đã ghi }. */
  const written = new Map<Element, Map<string, { orig: string | null; value: string | null }>>();

  function setAttr(el: Element, name: string, value: string | null) {
    let rec = written.get(el);
    if (!rec) written.set(el, (rec = new Map()));
    if (!rec.has(name)) rec.set(name, { orig: el.getAttribute(name), value });
    rec.get(name)!.value = value;
    if (value === null) el.removeAttribute(name);
    else el.setAttribute(name, value);
  }

  /** Trang tự đổi thuộc tính bridge đã ghi (React render lại, slider): bỏ ghi nhớ, nhường giá trị của trang. */
  function forgetChangedByPage() {
    for (const [el, rec] of written) {
      if (!el.isConnected) {
        written.delete(el);
        continue;
      }
      for (const [name, r] of rec) if (el.getAttribute(name) !== r.value) rec.delete(name);
      if (rec.size === 0) written.delete(el);
    }
  }

  let bgIds = 0;
  function scan(): void {
    if (slotsByFile.size === 0) return;
    mount();
    forgetChangedByPage();
    candidates = collect();

    // Thuộc tính cần ghi cho ảnh thay.
    const desired = new Map<Element, Map<string, string | null>>();
    const want = (el: Element, name: string, value: string | null) => {
      let m = desired.get(el);
      if (!m) desired.set(el, (m = new Map()));
      m.set(name, value);
    };
    const rules: string[] = [];
    for (const c of candidates) {
      const url = overrides.get(c.key);
      if (!url) continue;
      if (c.type === 'img') {
        const img = c.el as HTMLImageElement;
        const file = fileByKey.get(c.key);
        // So với giá trị GỐC của template (không phải giá trị bridge đã ghi): URL ảnh thay có thể dùng chung cho nhiều slot,
        // và thuộc tính bridge đã bỏ (srcset/sizes) vẫn phải được giữ ở trạng thái "bỏ" qua các lần quét.
        const matchesSlot = (u: string) => !!file && publicFileOfUrl(u, location.href) === file;
        const pic = img.parentElement instanceof HTMLPictureElement ? img.parentElement : null;
        let changedSource = false;
        // <picture>: chỉ đổi <source> của đúng file này, các khung hình khác giữ nguyên.
        if (pic) {
          for (const s of pic.querySelectorAll('source')) {
            if (srcsetUrls(origOf(s, 'srcset')).some(matchesSlot)) {
              want(s, 'srcset', url);
              changedSource = true;
            }
          }
        }
        const imgSet = origOf(img, 'srcset');
        if (!changedSource || matchesSlot(origOf(img, 'src') ?? '') || srcsetUrls(imgSet).some(matchesSlot)) {
          want(img, 'src', url);
          if (imgSet !== null) want(img, 'srcset', null);
          if (origOf(img, 'sizes') !== null) want(img, 'sizes', null);
        }
      } else if (c.type === 'video') {
        want(c.el, 'src', url);
      } else if (c.type === 'poster') {
        want(c.el, 'poster', url);
      } else {
        const id = c.el.dataset.wpBg ?? String(++bgIds);
        c.el.dataset.wpBg = id;
        setBgDisabled(true);
        const computed = getComputedStyle(c.el).backgroundImage;
        setBgDisabled(false);
        rules.push(`[data-wp-bg="${id}"]{background-image:${computed.split(c.rawUrl).join(url.replace(/"/g, '%22'))} !important}`);
      }
    }

    // Trả lại giá trị gốc ở chỗ không còn ảnh thay; ghi chỗ cần ghi.
    for (const [el, rec] of written) {
      for (const [name, r] of rec) {
        if (desired.get(el)?.has(name)) continue;
        if (r.orig === null) el.removeAttribute(name);
        else el.setAttribute(name, r.orig);
        rec.delete(name);
        if (el instanceof HTMLVideoElement && name === 'src') el.load();
      }
      if (rec.size === 0) written.delete(el);
    }
    for (const [el, m] of desired) {
      for (const [name, value] of m) {
        if (el.getAttribute(name) === value) continue;
        setAttr(el, name, value);
        if (el instanceof HTMLVideoElement && name === 'src') el.load();
      }
    }
    const css = rules.join('\n');
    if (bgStyle.textContent !== css) bgStyle.textContent = css;

    const byKey = new Map<string, boolean>();
    for (const c of candidates) byKey.set(c.key, (byKey.get(c.key) ?? false) || isVisible(c.el));
    const list = [...byKey].map(([key, visible]) => ({ key, visible }));
    const sig = JSON.stringify(list);
    if (sig !== lastFound) {
      lastFound = sig;
      post({ type: 'scan', found: list });
    }
    redraw();
  }

  function isVisible(el: HTMLElement): boolean {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    return typeof el.checkVisibility === 'function' ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true;
  }

  function visibleCandidateOf(key: string): Candidate | null {
    let first: Candidate | null = null;
    for (const c of candidates) {
      if (c.key !== key || !c.el.isConnected) continue;
      if (isVisible(c.el)) return c;
      first ??= c;
    }
    return first;
  }

  /** Phần tử của slot dưới con trỏ; nhiều phần tử chồng nhau thì lấy cái nhỏ nhất (ảnh con nằm trên ảnh nền). */
  function hit(x: number, y: number): Candidate | null {
    let best: Candidate | null = null;
    let bestArea = Infinity;
    for (const c of candidates) {
      if (!c.el.isConnected) continue;
      const r = c.el.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      if (!isVisible(c.el)) continue;
      const area = r.width * r.height;
      if (area < bestArea) {
        best = c;
        bestArea = area;
      }
    }
    return best;
  }

  /** Vùng dữ liệu API chứa phần tử dưới con trỏ (không tính ảnh dự phòng). */
  function apiZoneAt(target: EventTarget | null): HTMLElement | null {
    if (!(target instanceof Element) || layer.contains(target)) return null;
    return editZoneOf(target).zone === 'api' ? target.closest<HTMLElement>(API_SOURCE_SELECTOR) : null;
  }

  /**
   * Thứ dưới con trỏ: slot, hoặc vùng dữ liệu API. Con trỏ nằm trên nội dung API thì vùng API thắng khung tĩnh bọc ngoài
   * (khung tin, viền bảng rank vẫn chọn được ở phần không có dữ liệu); ảnh dự phòng nằm trong vùng API vẫn là slot.
   */
  function pick(e: MouseEvent): { cand: Candidate | null; api: HTMLElement | null } {
    const cand = hit(e.clientX, e.clientY);
    const api = apiZoneAt(e.target);
    if (!api || (cand && api.contains(cand.el))) return { cand, api: null };
    return { cand: null, api };
  }

  // ---- Sự kiện trên trang ----
  const hasFiles = (e: DragEvent) => !!e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files');
  const same = (a: Candidate | null, b: Candidate | null) => a?.el === b?.el && a?.key === b?.key;

  addEventListener(
    'mousemove',
    (e) => {
      if (!editing) return;
      const { cand: h, api } = e.altKey ? { cand: null, api: null } : pick(e);
      if (!same(h, hover) || api !== apiHover) {
        hover = h;
        apiHover = api;
        document.documentElement.style.cursor = h ? 'pointer' : api ? 'not-allowed' : '';
        redraw();
      }
    },
    { capture: true, passive: true },
  );

  // Chặn site nhận thao tác bấm lên phần tử của slot khi đang ở chế độ sửa (slider, link, tab...).
  for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup'] as const) {
    addEventListener(
      type,
      (e) => {
        if (editing && !e.altKey && pick(e).cand) e.stopImmediatePropagation();
      },
      { capture: true },
    );
  }
  addEventListener(
    'click',
    (e) => {
      if (!editing || e.altKey) return;
      const h = pick(e).cand;
      if (!h) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      selected = h.key;
      post({ type: 'select', key: h.key });
      redraw();
    },
    { capture: true },
  );

  addEventListener(
    'dragover',
    (e) => {
      if (!hasFiles(e)) return;
      // Luôn chặn để trình duyệt không mở file trong iframe.
      e.preventDefault();
      const { cand: h, api } = pick(e);
      e.dataTransfer!.dropEffect = h && !busy.has(h.key) ? 'copy' : 'none';
      if (!same(h, dropTarget) || api !== apiHover) {
        dropTarget = h;
        apiHover = api;
        redraw();
      }
    },
    { capture: true },
  );
  addEventListener(
    'dragleave',
    (e) => {
      if (e.relatedTarget === null && (dropTarget || apiHover)) {
        dropTarget = null;
        apiHover = null;
        redraw();
      }
    },
    { capture: true },
  );
  addEventListener(
    'drop',
    (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const h = pick(e).cand;
      dropTarget = null;
      apiHover = null;
      redraw();
      const file = e.dataTransfer!.files[0];
      if (!h || !file || busy.has(h.key)) return;
      selected = h.key;
      post({ type: 'select', key: h.key });
      post({ type: 'drop-file', key: h.key, file });
    },
    { capture: true },
  );

  addEventListener('scroll', redraw, { capture: true, passive: true });

  // ---- Message từ editor ----
  addEventListener('message', (e) => {
    if (e.origin !== parentOrigin || e.source !== window.parent || !isParentMessage(e.data)) return;
    const m = e.data;
    switch (m.type) {
      case 'init':
        slotsByFile.clear();
        for (const s of m.slots) slotsByFile.set(s.file, s);
        fileByKey = new Map(m.slots.map((s) => [s.key, s.file]));
        slotByKey = new Map(m.slots.map((s) => [s.key, s]));
        setOverrides(m.overrides);
        editing = m.editing;
        selected = m.selected;
        lastFound = '';
        scan();
        break;
      case 'overrides':
        setOverrides(m.overrides);
        scan();
        break;
      case 'mode':
        editing = m.editing;
        if (!editing) {
          hover = null;
          apiHover = null;
          document.documentElement.style.cursor = '';
        }
        redraw();
        break;
      case 'select': {
        selected = m.key;
        const c = m.key ? visibleCandidateOf(m.key) : null;
        if (c && m.reveal) c.el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        redraw();
        break;
      }
      case 'busy':
        busy = new Set(m.keys);
        redraw();
        break;
    }
  });

  function setOverrides(o: Record<string, string>) {
    overrides = new Map(Object.entries(o).filter(([, v]) => typeof v === 'string'));
    keysByOverrideUrl = new Map();
    for (const [k, u] of overrides) {
      const a = abs(u);
      keysByOverrideUrl.set(a, [...(keysByOverrideUrl.get(a) ?? []), k]);
    }
  }

  // ---- Quét lại khi trang đổi ----
  // Throttle (không debounce): slider đổi style liên tục vẫn được quét định kỳ, tối đa ~3 lần/giây; chạy lúc rảnh nếu có.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const schedule = () => {
    timer ??= setTimeout(() => {
      const run = () => {
        timer = undefined;
        scan();
      };
      if ('requestIdleCallback' in window) requestIdleCallback(run, { timeout: 300 });
      else run();
    }, 300);
  };
  const html = document.documentElement;
  new MutationObserver((records) => {
    const ours = (r: MutationRecord) => layer.contains(r.target) || r.target === bgStyle || bgStyle.contains(r.target) || (r.target === html && r.attributeName === 'style');
    if (records.every(ours)) return;
    schedule();
  }).observe(html, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'srcset', 'style', 'class', 'poster', 'hidden'] });
  // Đổi khung hình (pc/tablet/mb): media query, <picture>, currentSrc đổi mà không có mutation.
  addEventListener('resize', () => {
    redraw();
    schedule();
  });
  // Ảnh lazy/srcset tải xong làm đổi currentSrc.
  addEventListener(
    'load',
    (e) => {
      if (e.target instanceof HTMLImageElement || e.target instanceof HTMLVideoElement) schedule();
    },
    { capture: true },
  );

  let href = location.href;
  setInterval(() => {
    if (location.href !== href) {
      href = location.href;
      post({ type: 'navigate', href });
    }
    // Phần tử có hoạt ảnh di chuyển: cập nhật viền khi đang có viền.
    if (hover || selected || dropTarget || apiHover) redraw();
  }, 500);

  post({ type: 'ready', version: LIVE_EDIT_VERSION, href: location.href });
}
