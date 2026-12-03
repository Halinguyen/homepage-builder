import { SIMILAR_SIZE_TOLERANCE_PX, SLOT_ROLE_FALLBACK, type AssetMapSlot } from '@wp/contracts';
import { describe, expect, it } from 'vitest';
import { findSimilarGroups } from './similar.js';

let n = 0;
const slot = (key: string, width: number | null, height: number | null, over: Partial<AssetMapSlot> = {}): AssetMapSlot => ({
  key, name: `s ${String(++n).padStart(2, '0')} - ${key}`, file: `assets/images/home/x/${key}.png`, kind: 'image', role: 'btn', variant: 'all', mimeType: 'image/png', bytes: 1,
  width, height, bucket: 'section', page: 'home', section: 'x', block: null, group: null, usedInSections: [], acceptedMime: ['image/png'],
  aiGeneratable: false, detection: { method: 'folder', confidence: 1 }, originalObjectKey: null, ...over,
});
const noHash = () => null;
/** Nội dung ảnh giả: slot cùng "look" coi là giống (thay cho pHash + so ảnh của visual.ts). */
const lookOf = (looks: Record<string, string>) => (a: AssetMapSlot, b: AssetMapSlot) => !!looks[a.key] && looks[a.key] === looks[b.key];
const allAlike = () => true;
const noneAlike = () => false;
const keysOf = (gs: { slotKeys: string[] }[]) => gs.map((g) => [...g.slotKeys].sort());

describe('gom asset giống nhau (theo nội dung, detector 0.7.0)', () => {
  it('cùng cỡ nhưng khác nội dung -> KHÔNG gom (4 nút Fanpage/Giftcode/nạp thẻ/hỗ trợ cùng khung)', () => {
    const slots = [slot('fanpage', 325, 160), slot('giftcode', 325, 160), slot('payment', 325, 160), slot('support', 325, 160)];
    expect(findSimilarGroups(slots, noHash, noneAlike)).toEqual([]);
  });

  it('cùng nội dung, khác cỡ nhẹ -> gom thành gợi ý', () => {
    const [g, ...rest] = findSimilarGroups([slot('a', 325, 160), slot('b', 316, 155)], noHash, allAlike);
    expect(rest).toEqual([]);
    expect(g).toMatchObject({ identical: false, maxDelta: { w: 9, h: 5 } });
    expect(g!.id).toMatch(/^sg-[0-9a-f]{12}$/);
  });

  it('PC + MB cùng nội dung -> gom; các nút khác nội dung tách thành từng cặp', () => {
    const slots = [
      slot('fanpage-pc', 325, 160, { variant: 'pc' }), slot('fanpage-mb', 316, 155, { variant: 'mb' }),
      slot('giftcode', 325, 160), slot('giftcode-mb', 316, 155, { variant: 'mb' }),
      slot('support', 325, 160), slot('support-mb', 316, 155, { variant: 'mb' }),
    ];
    const looks = lookOf({ 'fanpage-pc': 'F', 'fanpage-mb': 'F', giftcode: 'G', 'giftcode-mb': 'G', support: 'S', 'support-mb': 'S' });
    expect(keysOf(findSimilarGroups(slots, noHash, looks)).sort()).toEqual([
      ['fanpage-mb', 'fanpage-pc'],
      ['giftcode', 'giftcode-mb'],
      ['support', 'support-mb'],
    ]);
  });

  it('trùng hash nội dung -> identical (kể cả PC/MB)', () => {
    const gs = findSimilarGroups([slot('btn-pc', 120, 40, { variant: 'pc' }), slot('btn-mb', 100, 34, { variant: 'mb' })], () => 'same', noneAlike);
    expect(gs).toHaveLength(1);
    expect(gs[0]!.identical).toBe(true);
    expect(gs[0]!.slotKeys.slice().sort()).toEqual(['btn-mb', 'btn-pc']);
  });

  it('cùng nội dung nhưng lệch quá 50px -> không gom; 50px ở biên vẫn gom', () => {
    expect(SIMILAR_SIZE_TOLERANCE_PX).toBe(50);
    expect(keysOf(findSimilarGroups([slot('a', 100, 100), slot('b', 150, 150)], noHash, allAlike))).toEqual([['a', 'b']]);
    expect(findSimilarGroups([slot('a', 100, 100), slot('b', 151, 100)], noHash, allAlike)).toEqual([]);
    expect(findSimilarGroups([slot('a', 100, 100), slot('b', 100, 151)], noHash, allAlike)).toEqual([]);
  });

  it('không bắc cầu: a~b, b~c nhưng a≁c -> chỉ {a, b}', () => {
    const pairs = new Set(['a|b', 'b|c']);
    const alike = (x: AssetMapSlot, y: AssetMapSlot) => pairs.has([x.key, y.key].sort().join('|'));
    const gs = findSimilarGroups([slot('c', 100, 40), slot('a', 100, 40), slot('b', 100, 40)], noHash, alike);
    expect(keysOf(gs)).toEqual([['a', 'b']]);
  });

  it('không gom khác role, khác kind, fallback với slot thường (dù cùng nội dung)', () => {
    const gs = findSimilarGroups(
      [
        slot('pc1', 100, 40, { variant: 'pc' }), slot('mb1', 100, 40, { variant: 'mb' }),
        slot('bg1', 100, 40, { role: 'bg' }), slot('ic1', 100, 40, { kind: 'icon' }), slot('fb1', 100, 40, { role: SLOT_ROLE_FALLBACK }),
      ],
      noHash,
      allAlike,
    );
    expect(keysOf(gs)).toEqual([['mb1', 'pc1']]);
  });

  it('bỏ qua slot thiếu kích thước, video, hiệu ứng, favicon; gom được khác section', () => {
    const gs = findSimilarGroups(
      [
        slot('a', 64, 64, { section: 'hero' }), slot('b', 60, 60, { bucket: 'layout', section: null, block: 'side-menu' }),
        slot('nosize', null, 64), slot('vid', 64, 64, { kind: 'video' }), slot('fx', 64, 64, { bucket: 'effect' }),
        slot('fav', 64, 64, { bucket: 'layout', block: 'document', file: 'favicon.png' }),
      ],
      noHash,
      allAlike,
    );
    expect(keysOf(gs)).toEqual([['a', 'b']]);
  });

  it('cùng hash -> identical; phần còn lại chỉ gom khi cùng nội dung', () => {
    const hash: Record<string, string> = { a: 'h1', b: 'h1', c: 'h1', d: 'h2' };
    const looks = lookOf({ d: 'D', e: 'D', f: 'X' });
    const gs = findSimilarGroups(
      [slot('a', 100, 40), slot('b', 100, 40), slot('c', 100, 40), slot('d', 120, 40), slot('e', 130, 40), slot('f', 125, 40)],
      (s) => hash[s.key],
      looks,
    );
    expect(gs.map((g) => ({ keys: [...g.slotKeys].sort(), identical: g.identical }))).toEqual([
      { keys: ['a', 'b', 'c'], identical: true },
      { keys: ['d', 'e'], identical: false },
    ]);
  });

  it('tất định: cùng đầu vào khác thứ tự -> cùng kết quả (id, thứ tự thành viên theo tên)', () => {
    const slots = [slot('x1', 100, 40), slot('x2', 120, 50), slot('x3', 140, 60), slot('x4', 200, 40), slot('x5', 230, 40)];
    const a = findSimilarGroups(slots, noHash, allAlike);
    const b = findSimilarGroups([...slots].reverse(), noHash, allAlike);
    expect(a).toEqual(b);
    expect(a[0]!.slotKeys).toEqual(['x1', 'x2', 'x3']);
  });
});
