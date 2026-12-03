import { SLOT_ROLE_FALLBACK, type AssetMap, type AssetMapSlot } from '@wp/contracts';
import { acceptedMime, isSlot } from './manifest-draft.js';
import { findSimilarGroups } from './similar.js';
import { assignSlotNames, type SlotPosition } from './slot-name.js';
import type { DetectedAsset, StaticDetection } from './types.js';

export const DETECTOR_NAME = '@wp/asset-detector';
export const DETECTOR_VERSION = '0.7.1';

/**
 * Vai trò là ảnh chữ hoặc khung trang trí: không cho sinh bằng AI (model vẽ chữ tiếng Việt có dấu không tin cậy,
 * khung/viền cần khớp pixel). Xem docs/architecture/ai-image-generation.md mục 1.
 */
const NON_AI_ROLES = new Set(['title', 'text', 'btn', 'logo', 'badge', 'frame', 'line', 'name', 'info', 'faction', 'skill']);

/** Asset -> vị trí object storage chứa bản sao ảnh gốc (worker quyết định; null nếu chưa tải lên). */
export type OriginalKeyOf = (asset: DetectedAsset) => string | null;

/** Chuyển kết quả detector sang hợp đồng `AssetMap` (lưu ở `projects.analysis.assetMap`). */
export function toAssetMap(det: StaticDetection, originalKeyOf: OriginalKeyOf = () => null): AssetMap {
  const warnings = [...det.warnings];
  const sectionPage = new Map<string, string>();
  for (const p of det.pages) for (const s of p.sections) if (!sectionPage.has(s)) sectionPage.set(s, p.page);

  const slots: AssetMapSlot[] = [];
  const positionByKey = new Map<string, SlotPosition>();
  const hashByKey = new Map<string, string>();
  const keyByFile = new Map<string, string>();
  const lookalikePairs = new Set<string>();
  for (const a of det.assets.filter(isSlot)) {
    const p = a.placement;
    if (p.bucket === 'unplaced' || p.bucket === 'cms' || p.bucket === 'font') {
      if (p.bucket === 'unplaced') warnings.push(`Chưa đặt được vào section: ${a.file}`);
      continue;
    }
    if (a.kind === 'font' || a.kind === 'embed') continue;
    slots.push({
      key: a.slotKey,
      file: a.file,
      kind: a.kind,
      // Ảnh dự phòng của dữ liệu API: vẫn là slot, editor gắn nhãn "Ảnh dự phòng".
      role: a.apiFallback ? SLOT_ROLE_FALLBACK : a.role,
      variant: a.variant,
      mimeType: a.mime,
      bytes: a.bytes,
      width: a.width ?? null,
      height: a.height ?? null,
      bucket: p.bucket,
      page: p.section ? (sectionPage.get(p.section) ?? p.page) : p.page,
      section: p.section,
      block: p.block,
      group: p.group,
      usedInSections: a.usedInSections,
      acceptedMime: acceptedMime(a),
      aiGeneratable: a.kind !== 'video' && p.bucket !== 'effect' && !NON_AI_ROLES.has(a.role ?? ''),
      detection: { method: p.method, confidence: p.confidence },
      originalObjectKey: originalKeyOf(a),
    });
    if (a.contentHash) hashByKey.set(a.slotKey, a.contentHash);
    keyByFile.set(a.file, a.slotKey);
    const pos = firstPosition(a);
    if (pos) positionByKey.set(a.slotKey, pos);
  }

  // Cặp cùng nội dung ảnh (detector 0.7.0): theo khoá slot, chỉ giữ cặp mà cả hai đều là slot.
  for (const a of det.assets)
    for (const f of a.lookalikes ?? []) {
      const k1 = keyByFile.get(a.file);
      const k2 = keyByFile.get(f);
      if (k1 && k2) lookalikePairs.add(pairKey(k1, k2));
    }

  // Section có slot nhưng không thấy trong JSX của trang nào: xếp cuối trang của nó theo thứ tự danh sách chuẩn.
  // Nhiều route cùng một trang (`/tin-tuc`, `/tin-tuc/danh-muc/*`): giữ lần xuất hiện đầu.
  const sections: AssetMap['sections'] = [];
  const listed = new Set<string>();
  for (const p of det.pages) {
    p.sections.forEach((name, i) => {
      if (listed.has(`${p.page}/${name}`)) return;
      listed.add(`${p.page}/${name}`);
      sections.push({ page: p.page, name, order: i + 1 });
    });
  }
  for (const s of slots) {
    if (s.bucket !== 'section' || !s.section) continue;
    const page = s.page ?? 'home';
    if (listed.has(`${page}/${s.section}`)) continue;
    listed.add(`${page}/${s.section}`);
    sections.push({ page, name: s.section, order: 100 + det.knownSections.indexOf(s.section) });
    s.page = page;
  }

  // Tên hiển thị: số thứ tự theo vị trí trên trang (khi có dữ liệu runtime), không có thì theo key.
  const names = assignSlotNames(slots, (s) => positionByKey.get(s.key) ?? null);
  for (const s of slots) s.name = names.get(s.key);

  const bySection: Record<string, string[]> = {};
  for (const c of det.colors) for (const sec of c.sections) (bySection[sec] ??= []).push(c.value);

  return {
    version: 1,
    detector: { name: DETECTOR_NAME, version: DETECTOR_VERSION },
    sections,
    slots,
    // Sau khi có tên: thứ tự thành viên và tên nhóm theo tên hiển thị.
    similarGroups: findSimilarGroups(
      slots,
      (s) => hashByKey.get(s.key),
      (a, b) => lookalikePairs.has(pairKey(a.key, b.key)),
    ),
    colors: {
      tokens: det.colors.filter((c) => c.token).map((c) => ({ token: c.token!, value: c.value })),
      bySection,
    },
    warnings,
  };
}

const pairKey = (a: string, b: string) => (a < b ? `${a}\n${b}` : `${b}\n${a}`);

/** Vị trí xuất hiện đầu tiên trên trang (runtime, ưu tiên phần tử đang hiện); null khi chỉ có dữ liệu tĩnh. */
function firstPosition(a: DetectedAsset): SlotPosition | null {
  const hits = a.runtime.filter((h) => h.visible);
  const list = hits.length ? hits : a.runtime;
  let best: SlotPosition | null = null;
  for (const h of list) if (!best || h.top < best.top || (h.top === best.top && h.left < best.left)) best = { top: h.top, left: h.left };
  return best;
}
