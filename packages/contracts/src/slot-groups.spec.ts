import { describe, expect, it } from 'vitest';
import {
  assetMapSchema,
  EMPTY_SLOT_GROUPS,
  effectiveSlotGroups,
  intersectAcceptedMime,
  maxSizeDelta,
  mergeSlotsInto,
  removeSlotFromGroup,
  slotGroupName,
  SlotGroupError,
  splitSlotGroup,
  suggestedSlotGroups,
  type AssetMap,
  type AssetMapSlot,
} from './index.js';

const slot = (key: string, name: string, over: Partial<AssetMapSlot> = {}): AssetMapSlot => ({
  key, name, file: `assets/images/${key}.png`, kind: 'image', role: 'btn', variant: 'all', mimeType: 'image/png', bytes: 1, width: 100, height: 40,
  bucket: 'section', page: 'home', section: 'hero', block: null, group: null, usedInSections: [], acceptedMime: ['image/png', 'image/webp'],
  aiGeneratable: false, detection: { method: 'folder', confidence: 1 }, originalObjectKey: null, ...over,
});

const map: Pick<AssetMap, 'slots' | 'similarGroups'> = {
  slots: [slot('a', 'hero 02 - Nút A'), slot('b', 'hero 01 - Nút B'), slot('c', 'hero 03 - Nút C', { acceptedMime: ['image/webp'] }), slot('d', 'menu 01 - Nút D'), slot('e', 'menu 02 - Nút E')],
  similarGroups: [
    { id: 'sg-same', slotKeys: ['d', 'e'], identical: true, maxDelta: { w: 0, h: 0 } },
    { id: 'sg-size', slotKeys: ['b', 'a', 'c'], identical: false, maxDelta: { w: 10, h: 2 } },
  ],
};

describe('nhóm slot đã gộp', () => {
  it('asset map cũ (không có similarGroups) vẫn hợp lệ', () => {
    const old = { version: 1, detector: { name: 'x', version: '0.4.0' }, sections: [], slots: [], colors: { tokens: [], bySection: {} }, warnings: [] };
    expect(assetMapSchema.safeParse(old).success).toBe(true);
    expect(effectiveSlotGroups(old)).toEqual([]);
  });

  it('nhóm trùng hệt mặc định đã gộp; nhóm giống kích thước chỉ là gợi ý', () => {
    const eff = effectiveSlotGroups(map, EMPTY_SLOT_GROUPS);
    expect(eff).toEqual([{ id: 'sg-same', slotKeys: ['d', 'e'], source: 'identical' }]);
    expect(suggestedSlotGroups(map, eff).map((g) => g.id)).toEqual(['sg-size']);
  });

  it('gộp: thứ tự theo tên, gợi ý biến mất; slot đã thuộc nhóm khác thì từ chối', () => {
    const { stored, id } = mergeSlotsInto(EMPTY_SLOT_GROUPS, map, ['a', 'b']);
    expect(id).toMatch(/^mg-[0-9a-f]{12}$/);
    // id ổn định với cùng thành viên, không phụ thuộc thứ tự gửi lên
    expect(mergeSlotsInto(EMPTY_SLOT_GROUPS, map, ['b', 'a']).id).toBe(id);
    const eff = effectiveSlotGroups(map, stored);
    expect(eff.find((g) => g.id === id)?.slotKeys).toEqual(['b', 'a']);
    expect(suggestedSlotGroups(map, eff)).toEqual([]);
    expect(() => mergeSlotsInto(stored, map, ['a', 'c'])).toThrow(SlotGroupError);
    expect(() => mergeSlotsInto(stored, map, ['c', 'd'])).toThrow(/đã thuộc nhóm sg-same/);
    expect(() => mergeSlotsInto(EMPTY_SLOT_GROUPS, map, ['a', 'zzz'])).toThrow(/không có/);
  });

  it('tách và bỏ khỏi nhóm (kể cả nhóm trùng hệt)', () => {
    const { stored, id } = mergeSlotsInto(EMPTY_SLOT_GROUPS, map, ['a', 'b', 'c']);
    const r1 = removeSlotFromGroup(stored, map, id, 'c');
    expect(r1.id).toBe(id);
    expect(effectiveSlotGroups(map, r1.stored).find((g) => g.id === id)?.slotKeys).toEqual(['b', 'a']);
    const r2 = removeSlotFromGroup(r1.stored, map, id, 'a');
    expect(r2.id).toBeNull();
    expect(effectiveSlotGroups(map, r2.stored).map((g) => g.id)).toEqual(['sg-same']);

    const split = splitSlotGroup(EMPTY_SLOT_GROUPS, map, 'sg-same');
    expect(split.dismissedIdentical).toEqual(['sg-same']);
    expect(effectiveSlotGroups(map, split)).toEqual([]);
    const removed = removeSlotFromGroup(EMPTY_SLOT_GROUPS, map, 'sg-same', 'd');
    expect(removed).toMatchObject({ id: null, stored: { dismissedIdentical: ['sg-same'], merged: [] } });
    expect(() => splitSlotGroup(EMPTY_SLOT_GROUPS, map, 'khong-co')).toThrow(SlotGroupError);
  });

  it('tiện ích: tên nhóm, MIME chung, chênh kích thước', () => {
    expect(slotGroupName('side-menu 02 - Nút APK', 4)).toBe('side-menu 02 - Nút APK (×4)');
    expect(intersectAcceptedMime(map.slots.slice(0, 3))).toEqual(['image/webp']);
    expect(maxSizeDelta([{ width: 100, height: 40 }, { width: 150, height: 10 }])).toEqual({ w: 50, h: 30 });
    expect(maxSizeDelta([{ width: null, height: 40 }, { width: 150, height: 10 }])).toBeNull();
  });
});
