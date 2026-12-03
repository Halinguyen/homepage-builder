import { slotNameOf, type AssetMap, type AssetMapSlot, type ProjectSlotGroups, type SimilarSlotGroup } from './asset-map.js';

/**
 * Nhóm slot đã gộp (docs/architecture/asset-detection.md mục 8): thay ảnh một slot trong nhóm là thay cho mọi thành viên.
 * Hàm thuần, dùng chung cho API (dựng `/slots`, kiểm manifest, endpoint gộp/tách) và web.
 *
 * Nhóm hiệu lực = nhóm người dùng gộp (`manifest.slotGroups.merged`) + nhóm trùng hệt nội dung của detector
 * (`similarGroups[identical]`) chưa bị tách (`dismissedIdentical`) và không chồng với nhóm người dùng.
 */
export interface EffectiveSlotGroup {
  id: string;
  /** Thứ tự theo tên hiển thị; thành viên đầu đặt tên cho nhóm. */
  slotKeys: string[];
  source: 'identical' | 'user';
}

type GroupMap = Pick<AssetMap, 'slots' | 'similarGroups'>;

export const EMPTY_SLOT_GROUPS: ProjectSlotGroups = { merged: [], dismissedIdentical: [] };

/** `side-menu 02 - Nút APK (×4)`. */
export const slotGroupName = (firstName: string, size: number): string => `${firstName} (×${size})`;

const compareSlots = (a: Pick<AssetMapSlot, 'key' | 'name'>, b: Pick<AssetMapSlot, 'key' | 'name'>) =>
  slotNameOf(a).localeCompare(slotNameOf(b), 'en', { numeric: true }) || a.key.localeCompare(b.key, 'en', { numeric: true });

/** Khoá theo thứ tự tên hiển thị (khoá lạ xếp cuối theo khoá). */
export function orderSlotKeys(keys: readonly string[], byKey: ReadonlyMap<string, Pick<AssetMapSlot, 'key' | 'name'>>): string[] {
  return [...keys].sort((a, b) => compareSlots(byKey.get(a) ?? { key: a }, byKey.get(b) ?? { key: b }));
}

export function effectiveSlotGroups(map: GroupMap, stored?: ProjectSlotGroups | null): EffectiveSlotGroup[] {
  const known = new Map(map.slots.map((s) => [s.key, s]));
  const taken = new Set<string>();
  const out: EffectiveSlotGroup[] = [];
  for (const g of stored?.merged ?? []) {
    // Slot không còn trong asset map (template đổi) bị bỏ qua; nhóm còn dưới 2 thành viên thì không hiệu lực.
    const keys = [...new Set(g.slotKeys)].filter((k) => known.has(k) && !taken.has(k));
    if (keys.length < 2) continue;
    for (const k of keys) taken.add(k);
    out.push({ id: g.id, slotKeys: orderSlotKeys(keys, known), source: 'user' });
  }
  const dismissed = new Set(stored?.dismissedIdentical ?? []);
  for (const g of map.similarGroups ?? []) {
    if (!g.identical || dismissed.has(g.id)) continue;
    if (g.slotKeys.length < 2 || g.slotKeys.some((k) => !known.has(k) || taken.has(k))) continue;
    for (const k of g.slotKeys) taken.add(k);
    out.push({ id: g.id, slotKeys: orderSlotKeys(g.slotKeys, known), source: 'identical' });
  }
  return out;
}

/** Gợi ý gộp: nhóm `identical: false` của detector (từ 0.7.0: cùng nội dung ảnh, khác file; trước đó: giống kích thước) mà chưa thành viên nào nằm trong nhóm đã gộp. */
export function suggestedSlotGroups(map: GroupMap, effective: readonly EffectiveSlotGroup[]): SimilarSlotGroup[] {
  const known = new Set(map.slots.map((s) => s.key));
  const grouped = new Set(effective.flatMap((g) => g.slotKeys));
  return (map.similarGroups ?? []).filter((g) => !g.identical && g.slotKeys.every((k) => known.has(k)) && !g.slotKeys.some((k) => grouped.has(k)));
}

/** Giao `acceptedMime` của các thành viên, giữ thứ tự của thành viên đầu. */
export function intersectAcceptedMime(slots: readonly { acceptedMime: readonly string[] }[]): string[] {
  const [first, ...rest] = slots;
  return first ? first.acceptedMime.filter((m) => rest.every((s) => s.acceptedMime.includes(m))) : [];
}

/** Chênh lệch kích thước lớn nhất giữa hai thành viên bất kỳ; null khi có thành viên thiếu kích thước. */
export function maxSizeDelta(slots: readonly { width: number | null; height: number | null }[]): { w: number; h: number } | null {
  if (slots.some((s) => !s.width || !s.height)) return null;
  const ws = slots.map((s) => s.width!);
  const hs = slots.map((s) => s.height!);
  return { w: Math.max(...ws) - Math.min(...ws), h: Math.max(...hs) - Math.min(...hs) };
}

export class SlotGroupError extends Error {
  constructor(
    readonly reason: 'not_found' | 'invalid' | 'conflict',
    message: string,
  ) {
    super(message);
    this.name = 'SlotGroupError';
  }
}

/** Hash chuỗi ổn định (FNV-1a 2 x 32 bit), không cần `node:crypto` để dùng được cả trên trình duyệt. */
function stableHash(s: string): string {
  let a = 0x811c9dc5;
  let b = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ c, 0x01000193 + 2) >>> 0;
  }
  return a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0');
}

const newUserGroupId = (keys: readonly string[], used: ReadonlySet<string>): string => {
  const base = `mg-${stableHash([...keys].sort().join('\n')).slice(0, 12)}`;
  let id = base;
  for (let i = 2; used.has(id); i++) id = `${base}-${i}`;
  return id;
};

const usedIds = (stored: ProjectSlotGroups, map: GroupMap) => new Set([...stored.merged.map((g) => g.id), ...(map.similarGroups ?? []).map((g) => g.id)]);

/**
 * Gộp các slot thành một nhóm người dùng. Từ chối khi: slot lạ, khác `kind`, không có MIME chung, hoặc slot đã thuộc nhóm khác
 * (tách/bỏ khỏi nhóm cũ trước).
 */
export function mergeSlotsInto(stored: ProjectSlotGroups, map: GroupMap, slotKeys: readonly string[]): { stored: ProjectSlotGroups; id: string } {
  const byKey = new Map(map.slots.map((s) => [s.key, s]));
  const keys = [...new Set(slotKeys)];
  if (keys.length < 2) throw new SlotGroupError('invalid', 'Cần ít nhất 2 slot khác nhau để gộp');
  const missing = keys.filter((k) => !byKey.has(k));
  if (missing.length) throw new SlotGroupError('invalid', `Slot không có trong kết quả nhận diện: ${missing.join(', ')}`);
  const slots = keys.map((k) => byKey.get(k)!);
  if (new Set(slots.map((s) => s.kind)).size > 1) throw new SlotGroupError('invalid', 'Chỉ gộp được slot cùng loại (ảnh, icon)');
  if (slots.some((s) => s.kind === 'video')) throw new SlotGroupError('invalid', 'Không gộp slot video');
  if (intersectAcceptedMime(slots).length === 0) throw new SlotGroupError('invalid', 'Các slot không có định dạng ảnh chung nên không gộp được');
  for (const g of effectiveSlotGroups(map, stored)) {
    const clash = keys.filter((k) => g.slotKeys.includes(k));
    if (clash.length) throw new SlotGroupError('conflict', `Slot đã thuộc nhóm ${g.id}: ${clash.map((k) => slotNameOf(byKey.get(k)!)).join(', ')}`);
  }
  const id = newUserGroupId(keys, usedIds(stored, map));
  return { stored: { ...stored, merged: [...stored.merged, { id, slotKeys: orderSlotKeys(keys, byKey) }] }, id };
}

/** Tách nhóm: nhóm người dùng bị xoá; nhóm trùng hệt được ghi vào `dismissedIdentical` (không tự gộp lại). */
export function splitSlotGroup(stored: ProjectSlotGroups, map: GroupMap, groupId: string): ProjectSlotGroups {
  const g = effectiveSlotGroups(map, stored).find((x) => x.id === groupId);
  if (!g) throw new SlotGroupError('not_found', 'Không có nhóm này');
  return g.source === 'user'
    ? { ...stored, merged: stored.merged.filter((x) => x.id !== groupId) }
    : { ...stored, dismissedIdentical: [...stored.dismissedIdentical, groupId] };
}

/**
 * Bỏ một slot khỏi nhóm. Còn dưới 2 thành viên thì nhóm không còn. Nhóm trùng hệt: ghi `dismissedIdentical` và tạo nhóm người dùng
 * với các thành viên còn lại (id mới). Trả id nhóm còn lại, hoặc null.
 */
export function removeSlotFromGroup(stored: ProjectSlotGroups, map: GroupMap, groupId: string, slotKey: string): { stored: ProjectSlotGroups; id: string | null } {
  const g = effectiveSlotGroups(map, stored).find((x) => x.id === groupId);
  if (!g) throw new SlotGroupError('not_found', 'Không có nhóm này');
  if (!g.slotKeys.includes(slotKey)) throw new SlotGroupError('not_found', 'Slot không thuộc nhóm này');
  const rest = g.slotKeys.filter((k) => k !== slotKey);
  if (g.source === 'user') {
    const merged = rest.length >= 2 ? stored.merged.map((x) => (x.id === groupId ? { id: x.id, slotKeys: rest } : x)) : stored.merged.filter((x) => x.id !== groupId);
    return { stored: { ...stored, merged }, id: rest.length >= 2 ? groupId : null };
  }
  const next: ProjectSlotGroups = { ...stored, dismissedIdentical: [...stored.dismissedIdentical, groupId] };
  if (rest.length < 2) return { stored: next, id: null };
  const id = newUserGroupId(rest, usedIds(next, map));
  return { stored: { ...next, merged: [...next.merged, { id, slotKeys: rest }] }, id };
}
