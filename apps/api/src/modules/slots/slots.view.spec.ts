import { projectSlotsResponseSchema, type AssetMap, type AssetMapSlot } from '@wp/contracts';
import type { ProjectManifest } from '@wp/manifest';
import { describe, expect, it } from 'vitest';
import { buildSlotsView, objectKeysToSign, type SlotsViewInput } from './slots.view.js';

const slot = (over: Partial<AssetMapSlot> & Pick<AssetMapSlot, 'key' | 'file'>): AssetMapSlot => ({
  kind: 'image',
  role: 'bg',
  variant: 'all',
  mimeType: 'image/jpeg',
  bytes: 100,
  width: 1920,
  height: 978,
  bucket: 'section',
  page: 'home',
  section: 'hero',
  block: null,
  group: null,
  usedInSections: ['hero'],
  acceptedMime: ['image/jpeg', 'image/webp'],
  aiGeneratable: true,
  detection: { method: 'folder+reference', confidence: 1 },
  originalObjectKey: `templates/t/sha/${over.file}`,
  ...over,
});

const MAP: AssetMap = {
  version: 1,
  detector: { name: 'test', version: '0' },
  sections: [
    { page: 'home', name: 'characters', order: 2 },
    { page: 'home', name: 'hero', order: 1 },
    { page: 'news-list', name: 'news-banner', order: 1 },
  ],
  slots: [
    slot({ key: 'home.hero.bg-hero.pc', file: 'assets/images/home/hero/bg-hero--pc.jpg', variant: 'pc', name: 'hero 01 - Nền hero' }),
    slot({ key: 'home.hero.bg-hero.mb', file: 'assets/images/home/hero/bg-hero--mb.jpg', variant: 'mb' }),
    slot({ key: 'home.hero.intro', file: 'assets/videos/hero-intro.mp4', kind: 'video', mimeType: 'video/mp4', aiGeneratable: false }),
    slot({ key: 'home.characters.character-02.art', file: 'c2/art.jpg', section: 'characters', group: 'character-02', role: 'art' }),
    slot({ key: 'home.characters.character-10.art', file: 'c10/art.jpg', section: 'characters', group: 'character-10', role: 'art' }),
    slot({ key: 'home.characters.title', file: 'title.png', section: 'characters', role: 'title', aiGeneratable: false }),
    slot({ key: 'news-list.news-banner.bg', file: 'news/bg.jpg', page: 'news-list', section: 'news-banner' }),
    slot({ key: 'layout.side-menu.btn-payment', file: 'side/btn.png', bucket: 'layout', page: null, section: null, block: 'side-menu', role: 'btn', originalObjectKey: null }),
    slot({ key: 'shared.logo-game', file: 'common/logo.png', bucket: 'shared', page: null, section: null, usedInSections: ['hero', 'news-banner'] }),
  ],
  colors: { tokens: [{ token: 'crimson', value: '#a61d24' }], bySection: { hero: ['#000000'] } },
  warnings: ['map-warning'],
};

const MANIFEST = {
  schemaVersion: 1,
  projectId: 'p1',
  source: { repositoryId: 'r', commitSha: 'abc1234' },
  assets: { 'home.hero.bg-hero.pc': { objectKey: 'projects/p1/assets/a1.webp', mimeType: 'image/webp' } },
  content: {},
  theme: { colors: { crimson: '#FF0000' } },
  styles: { customCss: '' },
  metadata: {},
} as ProjectManifest;

const input = (over: Partial<SlotsViewInput> = {}): SlotsViewInput => ({
  projectId: 'p1',
  sourceCommitSha: 'abc1234',
  analyzedAt: '2026-12-02T00:00:00.000Z',
  analysisWarnings: ['analysis-warning'],
  assetMap: MAP,
  manifestVersion: 3,
  manifest: MANIFEST,
  assetIdByObjectKey: new Map([['projects/p1/assets/a1.webp', 'asset-1']]),
  urlByObjectKey: new Map(objectKeysToSign(MAP, MANIFEST, {}).map((k) => [k, `https://signed/${k}`])),
  urlsExpireAt: '2026-12-02T01:00:00.000Z',
  query: {},
  ...over,
});

describe('buildSlotsView', () => {
  it('gom theo trang -> section đúng thứ tự, nhóm sắp theo số, khớp schema contracts', () => {
    const r = buildSlotsView(input());
    expect(projectSlotsResponseSchema.parse(r)).toEqual(r);
    expect(r.pages.map((p) => `${p.page}:${p.sections.map((s) => s.name).join(',')}`)).toEqual(['home:hero,characters', 'news-list:news-banner']);
    const chars = r.pages[0]!.sections[1]!;
    expect(chars.groups.map((g) => g.group)).toEqual([null, 'character-02', 'character-10']);
    expect(r.pages[0]!.sections[0]!.colors).toEqual(['#000000']);
    expect(r.layout.map((b) => b.block)).toEqual(['side-menu']);
    expect(r.shared[0]!.usedInSections).toEqual(['hero', 'news-banner']);
    expect(r.warnings).toEqual(['analysis-warning', 'map-warning']);
  });

  it('gắn ảnh gốc, giá trị manifest hiện tại và cặp pc/mb', () => {
    const r = buildSlotsView(input());
    const hero = r.pages[0]!.sections[0]!.groups[0]!.slots;
    const pc = hero.find((s) => s.key === 'home.hero.bg-hero.pc')!;
    expect(pc.pairKey).toBe('home.hero.bg-hero.mb');
    expect(pc.original).toEqual({ url: 'https://signed/templates/t/sha/assets/images/home/hero/bg-hero--pc.jpg', mimeType: 'image/jpeg', file: 'assets/images/home/hero/bg-hero--pc.jpg' });
    expect(pc.current).toEqual({ url: 'https://signed/projects/p1/assets/a1.webp', mimeType: 'image/webp', objectKey: 'projects/p1/assets/a1.webp', assetId: 'asset-1' });
    expect(hero.find((s) => s.key === 'home.hero.bg-hero.mb')!.current).toBeNull();
    // Tên hiển thị từ asset map; asset map cũ (chưa có name) thì trả key
    expect(pc.name).toBe('hero 01 - Nền hero');
    expect(hero.find((s) => s.key === 'home.hero.bg-hero.mb')!.name).toBe('home.hero.bg-hero.mb');
    expect(r.layout[0]!.slots[0]!.original).toBeNull(); // chưa sao lên storage
    expect(r.counts).toEqual({ total: 9, overridden: 1 });
    expect(r.theme.tokens).toEqual([{ token: 'crimson', default: '#a61d24', current: '#ff0000' }]);
  });

  it('lọc theo trang giữ layout/dùng chung; lọc theo loại áp cho mọi nhóm', () => {
    const byPage = buildSlotsView(input({ query: { page: 'news-list' } }));
    expect(byPage.pages.map((p) => p.page)).toEqual(['news-list']);
    expect(byPage.layout).toHaveLength(1);
    expect(byPage.shared).toHaveLength(1);

    const videos = buildSlotsView(input({ query: { kind: ['video'] } }));
    expect(videos.counts.total).toBe(1);
    expect(videos.pages[0]!.sections.map((s) => s.name)).toEqual(['hero']);
    expect(videos.layout).toEqual([]);
  });

  it('chưa có manifest: version 0, không slot nào bị ghi đè, token về mặc định', () => {
    const r = buildSlotsView(input({ manifest: null, manifestVersion: 0 }));
    expect(r.counts.overridden).toBe(0);
    expect(r.theme.tokens[0]!.current).toBe('#a61d24');
  });

  it('chỉ ký URL cho slot sau lọc và ảnh manifest đang dùng', () => {
    const keys = objectKeysToSign(MAP, MANIFEST, { kind: ['video'] });
    expect(keys).toEqual(['templates/t/sha/assets/videos/hero-intro.mp4']);
  });
});
