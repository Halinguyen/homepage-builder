import { isHubCdnUrl } from './conventions.js';
import type { PageBand, PageItem } from './runtime/collect-in-page.js';
import type { RuntimeCapture } from './runtime/capture.js';
import type { DetectedAsset, StaticDetection } from './types.js';

/** URL runtime -> đường dẫn trong `public/` (`/assets/...`). Xử lý `next/image` (`/_next/image?url=`). */
export function normalizeRuntimeUrl(raw: string, baseUrl: string): string {
  try {
    const u = new URL(raw, baseUrl);
    if (u.pathname === '/_next/image') return decodeURIComponent(u.searchParams.get('url') ?? '');
    return u.origin === new URL(baseUrl).origin ? decodeURIComponent(u.pathname) : u.toString();
  } catch {
    return raw;
  }
}

export interface VerticalGroup {
  id: string;
  top: number;
  bottom: number;
  source: 'band' | 'gap-cluster' | 'fixed' | 'hidden';
  items: PageItem[];
  /** Section thật (theo DOM) chiếm đa số trong nhóm — chỉ dùng để chấm điểm. */
  majoritySection: string | null;
}

/** Bỏ khối bọc (chứa ≥ 2 khối tách rời nhau) và khối lồng trùng phạm vi; còn lại là các dải section ứng viên. */
export function pickBands(candidates: PageBand[]): { top: number; bottom: number }[] {
  const boxes = candidates.map((b) => ({ top: b.top, bottom: b.top + b.height }));
  const inside = (a: { top: number; bottom: number }, c: { top: number; bottom: number }) => a.top >= c.top - 2 && a.bottom <= c.bottom + 2;
  const overlap = (a: { top: number; bottom: number }, b: { top: number; bottom: number }) => Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const isWrapper = (c: { top: number; bottom: number }) => {
    const inner = boxes.filter((a) => a !== c && inside(a, c) && a.bottom - a.top < (c.bottom - c.top) * 0.95);
    return inner.some((a) => inner.some((b) => b !== a && overlap(a, b) < 0.2 * Math.min(a.bottom - a.top, b.bottom - b.top)));
  };
  const kept = boxes.filter((c) => !isWrapper(c)).sort((a, b) => a.top - b.top || b.bottom - a.bottom);
  const out: { top: number; bottom: number }[] = [];
  for (const b of kept) {
    const last = out.at(-1);
    if (last && overlap(last, b) > 0.5 * Math.min(last.bottom - last.top, b.bottom - b.top)) {
      // Lồng nhau gần trùng: giữ khối lớn hơn (thường là chính thẻ section)
      if (b.bottom - b.top > last.bottom - last.top) out[out.length - 1] = b;
      continue;
    }
    out.push(b);
  }
  return out;
}

/**
 * Gom nhóm KHÔNG dùng thuộc tính data-*: chỉ dựa vào toạ độ dọc.
 *  1. Dải section = khối rộng ≥ 90% viewport, cao ≥ 25% viewport (sau khi bỏ khối bọc).
 *  2. Asset có tâm dọc nằm trong dải nào thì thuộc dải đó.
 *  3. Asset ngoài mọi dải: gom theo khoảng trống dọc (gap > 10% chiều cao viewport thì tách nhóm).
 *  4. Asset fixed/sticky và asset ẩn (rect = 0) không có toạ độ ý nghĩa: để nhóm riêng.
 */
export function groupVertically(capture: Pick<RuntimeCapture, 'items' | 'bands' | 'viewport'>, gapRatio = 0.1): VerticalGroup[] {
  const bands = pickBands(capture.bands);
  const groups: VerticalGroup[] = bands.map((b, i) => ({ id: `band-${i + 1}`, top: b.top, bottom: b.bottom, source: 'band', items: [], majoritySection: null }));
  const fixed: VerticalGroup = { id: 'fixed', top: 0, bottom: 0, source: 'fixed', items: [], majoritySection: null };
  const hidden: VerticalGroup = { id: 'hidden', top: 0, bottom: 0, source: 'hidden', items: [], majoritySection: null };
  const loose: PageItem[] = [];

  for (const it of capture.items) {
    if (!it.visible) hidden.items.push(it);
    else if (it.fixed) fixed.items.push(it);
    else {
      const cy = it.top + it.height / 2;
      const g = groups.find((x) => cy >= x.top && cy < x.bottom);
      if (g) g.items.push(it);
      else loose.push(it);
    }
  }

  loose.sort((a, b) => a.top - b.top);
  const gap = capture.viewport.height * gapRatio;
  let cur: VerticalGroup | null = null;
  let n = 0;
  for (const it of loose) {
    if (!cur || it.top > cur.bottom + gap) {
      cur = { id: `cluster-${++n}`, top: it.top, bottom: it.top + it.height, source: 'gap-cluster', items: [], majoritySection: null };
      groups.push(cur);
    }
    cur.items.push(it);
    cur.bottom = Math.max(cur.bottom, it.top + it.height);
  }

  const all = [...groups.filter((g) => g.items.length), fixed, hidden].filter((g) => g.items.length);
  for (const g of all) {
    const count = new Map<string, number>();
    for (const it of g.items) if (it.domSection) count.set(it.domSection, (count.get(it.domSection) ?? 0) + 1);
    g.majoritySection = [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  }
  return all.sort((a, b) => a.top - b.top);
}

export interface VerticalScore {
  viewport: string;
  /** Asset hiển thị, không fixed, có section DOM: phần trăm được gom đúng section. */
  accuracy: number;
  scored: number;
  correct: number;
  hidden: number;
  fixed: number;
  /** Section thật bị chia ra nhiều nhóm / nhóm chứa nhiều section thật. */
  splitSections: string[];
  mixedGroups: string[];
}

export function scoreVertical(viewport: string, groups: VerticalGroup[]): VerticalScore {
  let scored = 0;
  let correct = 0;
  const groupsPerSection = new Map<string, Set<string>>();
  const mixedGroups: string[] = [];
  for (const g of groups) {
    if (g.source === 'fixed' || g.source === 'hidden') continue;
    const secs = new Set(g.items.map((i) => i.domSection).filter((s): s is string => !!s));
    if (secs.size > 1) mixedGroups.push(`${g.id}: ${[...secs].join('+')}`);
    for (const it of g.items) {
      if (!it.domSection) continue;
      scored++;
      if (it.domSection === g.majoritySection) correct++;
      groupsPerSection.set(it.domSection, (groupsPerSection.get(it.domSection) ?? new Set()).add(g.id));
    }
  }
  return {
    viewport,
    accuracy: scored ? Math.round((correct / scored) * 1000) / 10 : 0,
    scored,
    correct,
    hidden: groups.find((g) => g.source === 'hidden')?.items.length ?? 0,
    fixed: groups.find((g) => g.source === 'fixed')?.items.length ?? 0,
    splitSections: [...groupsPerSection.entries()].filter(([, s]) => s.size > 1).map(([sec, s]) => `${sec} (${s.size} nhóm)`),
    mixedGroups,
  };
}

export interface RuntimeOnlyItem {
  url: string;
  via: PageItem['via'];
  viewport: string;
  domSection: string | null;
  domBlock: string | null;
  /** `api`: nằm trong `[data-api-source]` hoặc ảnh CDN Hub CMS — dữ liệu từ API, không bao giờ là slot. */
  kind: 'cms-or-external' | 'inline-svg' | 'embed' | 'api';
}

export interface MergeResult {
  assets: DetectedAsset[];
  runtimeOnly: RuntimeOnlyItem[];
  /** Asset tĩnh không xuất hiện ở viewport/trang nào đã render. */
  notRendered: string[];
  /** Asset mà section theo DOM khác section suy ra từ tầng tĩnh. */
  disagreements: { file: string; staticSection: string | null; domSections: string[] }[];
}

/** Gắn hình học runtime vào asset tĩnh; asset tĩnh chưa đặt được thì dùng section DOM, cuối cùng là nhóm dọc. */
export function mergeRuntime(det: StaticDetection, captures: RuntimeCapture[], baseUrl: string): MergeResult {
  const byUrl = new Map(det.assets.map((a) => [a.url, { ...a, runtime: [...a.runtime], placement: { ...a.placement, conflicts: [...a.placement.conflicts] } }]));
  const runtimeOnly: RuntimeOnlyItem[] = [];
  const seen = new Set<string>();

  for (const cap of captures) {
    const groups = groupVertically(cap);
    const groupOf = new Map<PageItem, VerticalGroup>();
    for (const g of groups) for (const it of g.items) groupOf.set(it, g);
    for (const it of cap.items) {
      const url = it.url === 'inline:svg' ? it.url : normalizeRuntimeUrl(it.url, baseUrl);
      // Nội dung render từ API (marker `data-api-source`, trừ ảnh dự phòng `data-api-fallback`) và ảnh CDN Hub: bỏ qua.
      if ((it.apiSource && !it.apiFallback) || isHubCdnUrl(url)) {
        runtimeOnly.push({ url, via: it.via, viewport: cap.viewportName, domSection: it.domSection, domBlock: it.domBlock, kind: 'api' });
        continue;
      }
      const asset = byUrl.get(url);
      if (!asset) {
        const kind = it.via === 'svg' ? 'inline-svg' : it.via === 'iframe' ? 'embed' : 'cms-or-external';
        runtimeOnly.push({ url, via: it.via, viewport: cap.viewportName, domSection: it.domSection, domBlock: it.domBlock, kind });
        continue;
      }
      seen.add(url);
      if (it.apiFallback) asset.apiFallback = true;
      asset.runtime.push({
        viewport: `${cap.viewportName}:${cap.pagePath}`,
        top: it.top,
        left: it.left,
        width: it.width,
        height: it.height,
        visible: it.visible,
        fixed: it.fixed,
        domSection: it.domSection,
        domBlock: it.domBlock,
        via: it.via,
        ...(it.apiFallback ? { apiFallback: true } : {}),
      });
      if (asset.placement.bucket === 'unplaced') {
        if (it.domSection) {
          asset.placement = { ...asset.placement, section: it.domSection, bucket: 'section', method: 'dom', confidence: 0.95 };
        } else {
          const g = groupOf.get(it);
          if (g && g.source !== 'hidden') asset.placement = { ...asset.placement, section: `${cap.pagePath}#${g.id}`, bucket: 'section', method: 'vertical', confidence: 0.5 };
        }
      }
    }
  }

  const assets = [...byUrl.values()];
  const disagreements = assets
    .filter((a) => a.placement.bucket === 'section' && a.placement.method !== 'dom' && a.placement.method !== 'vertical')
    .map((a) => ({ file: a.file, staticSection: a.placement.section, domSections: [...new Set(a.runtime.map((r) => r.domSection).filter((s): s is string => !!s))] }))
    .filter((d) => d.domSections.length > 0 && !d.domSections.includes(d.staticSection ?? ''));

  return {
    assets,
    runtimeOnly,
    notRendered: assets.filter((a) => !seen.has(a.url) && a.origin === 'template').map((a) => a.file),
    disagreements,
  };
}
