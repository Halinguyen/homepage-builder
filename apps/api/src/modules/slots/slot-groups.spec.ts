import { effectiveSlotGroups, projectSlotsResponseSchema, type AssetMap, type AssetMapSlot } from '@wp/contracts';
import type { ProjectManifest } from '@wp/manifest';
import { describe, expect, it } from 'vitest';
import { propagateGroupAssets } from './slot-group-assets.js';
import { buildSlotsView } from './slots.view.js';

const slot = (key: string, name: string, over: Partial<AssetMapSlot> = {}): AssetMapSlot => ({
  key, name, file: `assets/images/${key}.png`, kind: 'image', role: 'btn', variant: 'all', mimeType: 'image/png', bytes: 1, width: 200, height: 60,
  bucket: 'section', page: 'home', section: 'hero', block: null, group: null, usedInSections: [], acceptedMime: ['image/png', 'image/webp'],
  aiGeneratable: false, detection: { method: 'folder', confidence: 1 }, originalObjectKey: null, ...over,
});

const MAP: AssetMap = {
  version: 1,
  detector: { name: 'test', version: '0.5.0' },
  sections: [{ page: 'home', name: 'hero', order: 1 }],
  slots: [
    slot('home.hero.btn-apk', 'hero 01 - Nút APK'),
    slot('layout.side-menu.btn-apk', 'side-menu 01 - Nút APK', { bucket: 'layout', page: null, section: null, block: 'side-menu' }),
    slot('home.hero.btn-ios', 'hero 02 - Nút iOS', { width: 230 }),
    slot('home.hero.btn-pc', 'hero 03 - Nút PC', { width: 240, acceptedMime: ['image/webp'] }),
  ],
  similarGroups: [
    { id: 'sg-same', slotKeys: ['home.hero.btn-apk', 'layout.side-menu.btn-apk'], identical: true, maxDelta: { w: 0, h: 0 } },
    { id: 'sg-size', slotKeys: ['home.hero.btn-ios', 'home.hero.btn-pc'], identical: false, maxDelta: { w: 10, h: 0 } },
  ],
  colors: { tokens: [], bySection: {} },
  warnings: [],
};

const manifest = (over: Partial<ProjectManifest> = {}): ProjectManifest =>
  ({ schemaVersion: 1, projectId: 'p', source: { repositoryId: 'r', commitSha: 'abc1234' }, assets: {}, content: {}, theme: { colors: {} }, styles: { customCss: '' }, metadata: {}, ...over }) as ProjectManifest;

const view = (m: ProjectManifest | null) =>
  buildSlotsView({
    projectId: 'p', sourceCommitSha: 'abc1234', analyzedAt: new Date().toISOString(), analysisWarnings: [], assetMap: MAP, manifestVersion: m ? 1 : 0, manifest: m,
    assetIdByObjectKey: new Map(), urlByObjectKey: new Map(), urlsExpireAt: new Date().toISOString(), query: {},
  });

describe('/slots: nhóm đã gộp và gợi ý', () => {
  it('trùng hệt -> đã gộp sẵn; giống kích thước -> gợi ý; slot mang tham chiếu nhóm', () => {
    const r = projectSlotsResponseSchema.parse(view(null));
    expect(r.mergedGroups).toEqual([
      expect.objectContaining({ id: 'sg-same', name: 'hero 01 - Nút APK (×2)', size: 2, source: 'identical', sameImage: true, maxDelta: { w: 0, h: 0 }, acceptedMime: ['image/png', 'image/webp'] }),
    ]);
    expect(r.suggestedGroups).toEqual([{ id: 'sg-size', name: 'hero 02 - Nút iOS (×2)', slotKeys: ['home.hero.btn-ios', 'home.hero.btn-pc'], maxDelta: { w: 10, h: 0 } }]);
    expect(r.layout[0]!.slots[0]!.mergedGroup).toMatchObject({ id: 'sg-same', size: 2 });
    expect(r.pages[0]!.sections[0]!.groups[0]!.slots.find((s) => s.key === 'home.hero.btn-ios')!.mergedGroup).toBeNull();
  });

  it('người dùng gộp gợi ý và tách nhóm trùng hệt', () => {
    const m = manifest({ slotGroups: { merged: [{ id: 'mg-1', slotKeys: ['home.hero.btn-pc', 'home.hero.btn-ios'] }], dismissedIdentical: ['sg-same'] } });
    const r = view(m);
    expect(r.mergedGroups.map((g) => [g.id, g.source, g.slotKeys, g.acceptedMime])).toEqual([['mg-1', 'user', ['home.hero.btn-ios', 'home.hero.btn-pc'], ['image/webp']]]);
    expect(r.suggestedGroups).toEqual([]);
  });
});

describe('thay ảnh một slot trong nhóm áp cho cả nhóm', () => {
  const byKey = new Map(MAP.slots.map((s) => [s.key, s]));
  const groups = effectiveSlotGroups(MAP, { merged: [{ id: 'mg-1', slotKeys: ['home.hero.btn-ios', 'home.hero.btn-pc'] }], dismissedIdentical: [] });
  const webp = { objectKey: 'projects/p/assets/1.webp', mimeType: 'image/webp' as const };
  const png = { objectKey: 'projects/p/assets/2.png', mimeType: 'image/png' as const };

  it('đổi một thành viên -> chép cho mọi thành viên; về ảnh gốc cũng áp cả nhóm', () => {
    const r = propagateGroupAssets({}, { 'home.hero.btn-apk': png }, groups, byKey);
    expect(r.problems).toEqual([]);
    expect(r.assets).toEqual({ 'home.hero.btn-apk': png, 'layout.side-menu.btn-apk': png });
    const back = propagateGroupAssets(r.assets, { 'layout.side-menu.btn-apk': png }, groups, byKey);
    expect(back.assets).toEqual({});
  });

  it('ảnh không hợp với một thành viên -> từ chối, nêu rõ thành viên; đổi khác nhau trong nhóm -> lỗi', () => {
    const bad = propagateGroupAssets({}, { 'home.hero.btn-ios': png }, groups, byKey);
    expect(bad.problems).toEqual([{ path: 'assets.home.hero.btn-ios.mimeType', message: expect.stringContaining('hero 03 - Nút PC không nhận loại này') }]);
    const ok = propagateGroupAssets({}, { 'home.hero.btn-ios': webp }, groups, byKey);
    expect(ok.assets['home.hero.btn-pc']).toEqual(webp);
    const mixed = propagateGroupAssets({}, { 'home.hero.btn-apk': png, 'layout.side-menu.btn-apk': { ...png, objectKey: 'projects/p/assets/3.png' } }, groups, byKey);
    expect(mixed.problems[0]!.message).toMatch(/cùng một ảnh/);
  });

  it('nhóm không có thành viên nào đổi thì giữ nguyên (kể cả khi đang khác ảnh nhau)', () => {
    const prev = { 'home.hero.btn-ios': webp };
    expect(propagateGroupAssets(prev, prev, groups, byKey)).toEqual({ assets: prev, problems: [] });
  });
});
