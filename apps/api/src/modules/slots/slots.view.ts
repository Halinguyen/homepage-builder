import {
  effectiveSlotGroups,
  intersectAcceptedMime,
  maxSizeDelta,
  slotGroupName,
  slotNameOf,
  suggestedSlotGroups,
  type AssetMap,
  type AssetMapSlot,
  type MergedSlotGroupView,
  type ProjectSlotsResponse,
  type SlotGroupView,
  type SlotMergedGroupRef,
  type SlotsQuery,
  type SlotView,
  type SuggestedSlotGroupView,
} from '@wp/contracts';
import type { ProjectManifest } from '@wp/manifest';

export interface SlotsViewInput {
  projectId: string;
  sourceCommitSha: string;
  analyzedAt: string;
  analysisWarnings: string[];
  assetMap: AssetMap;
  manifestVersion: number;
  manifest: ProjectManifest | null;
  /** objectKey -> id asset READY của project (ảnh đang dùng trong manifest). */
  assetIdByObjectKey: Map<string, string>;
  /** objectKey -> presigned GET URL. Thiếu thì coi như không xem được. */
  urlByObjectKey: Map<string, string>;
  urlsExpireAt: string;
  query: SlotsQuery;
}

/** Object key cần ký URL: ảnh gốc của slot sau lọc + ảnh manifest đang trỏ tới. */
export function objectKeysToSign(map: AssetMap, manifest: ProjectManifest | null, query: SlotsQuery): string[] {
  const keys = new Set<string>();
  for (const s of filterSlots(map.slots, query)) {
    if (s.originalObjectKey) keys.add(s.originalObjectKey);
    const cur = manifest?.assets[s.key];
    if (cur) keys.add(cur.objectKey);
  }
  return [...keys];
}

function filterSlots(slots: AssetMapSlot[], query: SlotsQuery): AssetMapSlot[] {
  return slots.filter((s) => {
    if (query.kind && !query.kind.includes(s.kind)) return false;
    // Lọc theo trang chỉ áp cho slot thuộc section; layout/dùng chung/hiệu ứng có mặt ở mọi trang.
    if (query.page && s.bucket === 'section' && s.page !== query.page) return false;
    return true;
  });
}

const pairOf = (key: string): string | null => (key.endsWith('.pc') ? `${key.slice(0, -3)}.mb` : key.endsWith('.mb') ? `${key.slice(0, -3)}.pc` : null);

/**
 * Dựng phản hồi `/slots` cho editor: gom slot theo trang -> section -> nhóm, gắn ảnh gốc và giá trị manifest hiện tại.
 * Hàm thuần (không I/O) để test được; service lo đọc DB và ký URL.
 */
export function buildSlotsView(input: SlotsViewInput): ProjectSlotsResponse {
  const { assetMap: map, manifest } = input;
  const slots = filterSlots(map.slots, input.query);
  const allKeys = new Set(map.slots.map((s) => s.key));
  const groups = buildGroupViews(map, manifest);

  const toView = (s: AssetMapSlot): SlotView => {
    const cur = manifest?.assets[s.key];
    const pair = pairOf(s.key);
    const originalUrl = s.originalObjectKey ? input.urlByObjectKey.get(s.originalObjectKey) : undefined;
    const currentUrl = cur ? input.urlByObjectKey.get(cur.objectKey) : undefined;
    return {
      key: s.key,
      // Asset map do detector < 0.4.0 ghi chưa có tên: trả key (analyze lại để có tên).
      name: slotNameOf(s),
      file: s.file,
      kind: s.kind,
      role: s.role,
      variant: s.variant,
      pairKey: pair && allKeys.has(pair) ? pair : null,
      width: s.width,
      height: s.height,
      acceptedMime: s.acceptedMime,
      aiGeneratable: s.aiGeneratable,
      original: originalUrl ? { url: originalUrl, mimeType: s.mimeType, file: s.file } : null,
      current: cur && currentUrl ? { url: currentUrl, mimeType: cur.mimeType, objectKey: cur.objectKey, assetId: input.assetIdByObjectKey.get(cur.objectKey) ?? null } : null,
      usedInSections: s.usedInSections,
      detection: s.detection,
      mergedGroup: groups.refByKey.get(s.key) ?? null,
    };
  };
  const byKey = (a: SlotView, b: SlotView) => a.key.localeCompare(b.key);

  // Trang -> section theo thứ tự của assetMap.sections
  const pageOrder: string[] = [];
  for (const s of map.sections) if (!pageOrder.includes(s.page)) pageOrder.push(s.page);
  const pages: ProjectSlotsResponse['pages'] = [];
  for (const page of pageOrder) {
    if (input.query.page && page !== input.query.page) continue;
    const sections = map.sections
      .filter((s) => s.page === page)
      .sort((a, b) => a.order - b.order)
      .map((sec) => {
        const inSection = slots.filter((s) => s.bucket === 'section' && s.page === page && s.section === sec.name);
        const groups = new Map<string | null, SlotView[]>();
        for (const s of inSection) groups.set(s.group, [...(groups.get(s.group) ?? []), toView(s)]);
        const groupViews: SlotGroupView[] = [...groups.entries()]
          .sort(([a], [b]) => (a === null ? -1 : b === null ? 1 : a.localeCompare(b, undefined, { numeric: true })))
          .map(([group, list]) => ({ group, slots: list.sort(byKey) }));
        return { name: sec.name, order: sec.order, colors: map.colors.bySection[sec.name] ?? [], groups: groupViews };
      })
      .filter((s) => s.groups.length > 0);
    if (sections.length) pages.push({ page, sections });
  }

  const layoutBlocks = new Map<string, SlotView[]>();
  for (const s of slots.filter((x) => x.bucket === 'layout')) {
    const block = s.block ?? 'other';
    layoutBlocks.set(block, [...(layoutBlocks.get(block) ?? []), toView(s)]);
  }

  const views = {
    shared: slots.filter((s) => s.bucket === 'shared').map(toView).sort(byKey),
    effects: slots.filter((s) => s.bucket === 'effect').map(toView).sort(byKey),
  };
  const all = slots.map((s) => s.key);
  const themeColors = manifest?.theme.colors ?? {};

  return {
    projectId: input.projectId,
    sourceCommitSha: input.sourceCommitSha,
    manifestVersion: input.manifestVersion,
    analyzedAt: input.analyzedAt,
    urlsExpireAt: input.urlsExpireAt,
    theme: { tokens: map.colors.tokens.map((t) => ({ token: t.token, default: t.value, current: themeColors[t.token]?.toLowerCase() ?? t.value })) },
    pages,
    layout: [...layoutBlocks.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([block, list]) => ({ block, slots: list.sort(byKey) })),
    shared: views.shared,
    effects: views.effects,
    counts: { total: all.length, overridden: all.filter((k) => manifest?.assets[k]).length },
    mergedGroups: groups.merged,
    suggestedGroups: groups.suggested,
    warnings: [...input.analysisWarnings, ...map.warnings].slice(0, 50),
  };
}

/**
 * Nhóm đã gộp (người dùng gộp + trùng hệt chưa tách) và gợi ý gộp (giống kích thước), tính trên mọi slot của asset map
 * (không theo bộ lọc trang/loại) để thẻ nhóm luôn đủ thành viên. Tên nhóm: tên thành viên đầu + " (×N)".
 */
function buildGroupViews(map: AssetMap, manifest: ProjectManifest | null): { merged: MergedSlotGroupView[]; suggested: SuggestedSlotGroupView[]; refByKey: Map<string, SlotMergedGroupRef> } {
  const byKey = new Map(map.slots.map((s) => [s.key, s]));
  const effective = effectiveSlotGroups(map, manifest?.slotGroups);
  const refByKey = new Map<string, SlotMergedGroupRef>();
  const sig = (k: string) => {
    const a = manifest?.assets[k];
    return a ? `${a.objectKey}|${a.mimeType}` : '';
  };
  const merged = effective.map((g): MergedSlotGroupView => {
    const members = g.slotKeys.map((k) => byKey.get(k)!);
    const ref: SlotMergedGroupRef = { id: g.id, name: slotGroupName(slotNameOf(members[0]!), members.length), size: members.length, slotKeys: g.slotKeys, acceptedMime: intersectAcceptedMime(members) };
    for (const k of g.slotKeys) refByKey.set(k, ref);
    return { ...ref, source: g.source, maxDelta: maxSizeDelta(members), sameImage: new Set(g.slotKeys.map(sig)).size === 1 };
  });
  const suggested = suggestedSlotGroups(map, effective).map((g) => ({
    id: g.id,
    name: slotGroupName(slotNameOf(byKey.get(g.slotKeys[0]!)!), g.slotKeys.length),
    slotKeys: g.slotKeys,
    maxDelta: g.maxDelta,
  }));
  return { merged, suggested, refByKey };
}
