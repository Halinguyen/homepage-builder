import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { SLOT_ROLE_FALLBACK } from '@wp/contracts';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { toAssetMap } from './asset-map.js';
import { isHubCdnUrl } from './conventions.js';
import { groupVertically, mergeRuntime, normalizeRuntimeUrl, pickBands, scoreVertical } from './group.js';
import { buildManifestDraft } from './manifest-draft.js';
import type { PageItem } from './runtime/collect-in-page.js';
import { detectStatic } from './static/detect.js';
import { folderPlacement, roleOf, splitName } from './static/inventory.js';
import { extractFallbackUrls, extractReferences, normalizeColor } from './static/source-scan.js';
import type { DetectedAsset, StaticDetection } from './types.js';

const SECTIONS = ['hero', 'announcement', 'characters'];

describe('quy ước tên và thư mục (STANDARD 7)', () => {
  it('tách variant và vai trò', () => {
    expect(splitName('bg-hero--mb.jpg')).toEqual({ stem: 'bg-hero', ext: 'jpg', variant: 'mb' });
    expect(splitName('hero-intro--pc.mp4').variant).toBe('pc');
    expect(roleOf('btn-download')).toBe('btn');
    expect(roleOf('skill-2')).toBe('skill');
    expect(roleOf('something')).toBeNull();
  });

  it('đọc section, block, nhóm từ đường dẫn', () => {
    expect(folderPlacement('assets/images/home/characters/character-01/art.jpg', SECTIONS)).toEqual({ scope: 'page', page: 'home', section: 'characters', group: 'character-01' });
    expect(folderPlacement('assets/images/home/bg-home.jpg', SECTIONS)).toEqual({ scope: 'page', page: 'home' });
    expect(folderPlacement('assets/images/layout/side-menu/btn-payment.png', SECTIONS)).toEqual({ scope: 'layout', block: 'side-menu' });
    expect(folderPlacement('assets/videos/hero-intro--pc.mp4', SECTIONS)).toEqual({ scope: 'videos', page: 'home', section: 'hero' });
    expect(folderPlacement('assets/mock/slides/slide-01.png', SECTIONS).scope).toBe('cms');
    expect(folderPlacement('favicon.png', SECTIONS).scope).toBe('root');
    expect(folderPlacement('favicon/apple-touch-icon.png', SECTIONS).scope).toBe('root');
  });
});

describe('quét tham chiếu trong source', () => {
  it('resolve hằng + template literal, nâng pattern thành chính xác nhờ tên file trần', () => {
    const code = `
      const ASSET_DIR = "/assets/images/home/announcement";
      const LINKS = [{ file: "btn-payment.png" }, { file: "btn-gift.png" }];
      // comment nhắc /assets/images/home/zzz/khong-tinh.png
      export const X = () => LINKS.map((l) => <img src={\`\${ASSET_DIR}/\${l.file}\`} className="bg-[url(/assets/images/common/frame.png)]" />);
    `;
    const refs = extractReferences(code, 'a.tsx');
    const urls = refs.map((r) => `${r.match}:${r.url}`).sort();
    expect(urls).toEqual([
      'exact:/assets/images/common/frame.png',
      'exact:/assets/images/home/announcement/btn-gift.png',
      'exact:/assets/images/home/announcement/btn-payment.png',
      'pattern:/assets/images/home/announcement/*',
    ]);
  });

  it('biến runtime trong đường dẫn thành pattern', () => {
    const code = 'const D = "/assets/images/home/characters"; const dir = `${D}/${id}`; const a = `${dir}/art.jpg`;';
    expect(extractReferences(code, 'c.ts').map((r) => r.url)).toContain('/assets/images/home/characters/*/art.jpg');
  });

  it('chuẩn hoá màu', () => {
    expect(normalizeColor('#FFF')).toBe('#ffffff');
    expect(normalizeColor('rgba(0, 0, 0, 0.3)')).toBe('#0000004d');
    expect(normalizeColor('rgba(0,0,0,0)')).toBeNull();
    expect(normalizeColor('#ff0000ff')).toBe('#ff0000');
  });
});

describe('gom nhóm theo trục dọc', () => {
  const item = (top: number, height: number, domSection: string | null, extra: Partial<PageItem> = {}): PageItem => ({
    url: `/a/${top}.png`,
    via: 'img',
    top,
    left: 0,
    width: 100,
    height,
    visible: true,
    fixed: false,
    domSection,
    domBlock: null,
    path: '',
    ...extra,
  });
  const band = (top: number, height: number) => ({ top, height, width: 1920, tag: 'section', domSection: null });

  it('bỏ khối bọc và khối lồng trùng, giữ một dải mỗi section', () => {
    const bands = [band(0, 3000), band(0, 1000), band(0, 1000), band(1000, 1000), band(2000, 1000), band(2010, 980)];
    expect(pickBands(bands)).toEqual([
      { top: 0, bottom: 1000 },
      { top: 1000, bottom: 2000 },
      { top: 2000, bottom: 3000 },
    ]);
  });

  it('gán theo tâm dọc, tách fixed/ẩn, chấm điểm theo section DOM', () => {
    const groups = groupVertically({
      viewport: { width: 1920, height: 1000 },
      bands: [band(0, 1000), band(1000, 1000)],
      items: [item(100, 50, 'hero'), item(980, 40, 'announcement'), item(1500, 50, 'announcement'), item(0, 0, 'hero', { visible: false }), item(10, 50, null, { fixed: true }), item(2600, 50, null), item(2620, 50, null)],
    });
    expect(groups.map((g) => `${g.id}:${g.items.length}`)).toEqual(['band-1:1', 'fixed:1', 'hidden:1', 'band-2:2', 'cluster-1:2']);
    const score = scoreVertical('pc', groups);
    expect(score.accuracy).toBe(100);
    expect(score.hidden).toBe(1);
  });

  it('chuẩn hoá URL runtime, kể cả next/image', () => {
    expect(normalizeRuntimeUrl('http://localhost:3000/_next/image?url=%2Fassets%2Fa.png&w=640', 'http://localhost:3000')).toBe('/assets/a.png');
    expect(normalizeRuntimeUrl('http://localhost:3000/assets/b%20c.png', 'http://localhost:3000')).toBe('/assets/b c.png');
    expect(normalizeRuntimeUrl('https://cdn.example/x.png', 'http://localhost:3000')).toBe('https://cdn.example/x.png');
  });
});

const T030 = fileURLToPath(new URL('../../../templates/t030-giang-ho-ky-ngo', import.meta.url));

describe.skipIf(!existsSync(T030))('tích hợp: t030-giang-ho-ky-ngo (chỉ tầng tĩnh)', () => {
  it('đặt được mọi asset, không mâu thuẫn, manifest nháp hợp lệ', async () => {
    const det = await detectStatic(T030);
    expect(det.assets.filter((a) => a.placement.bucket === 'unplaced')).toEqual([]);
    expect(det.assets.flatMap((a) => a.placement.conflicts)).toEqual([]);
    const sec = (name: string) => det.assets.filter((a) => a.placement.section === name);
    expect(sec('characters').length).toBeGreaterThanOrEqual(30);
    expect(sec('hero').map((a) => a.kind).sort()).toEqual(['image', 'image', 'video', 'video']);
    expect(det.colors.find((c) => c.token === 'gold')?.sections).toEqual(['ranking']);
    // og:image `common/img-share.jpg` đã được bổ sung (ảnh tự ghép), không còn cảnh báo tham chiếu thiếu file
    expect(det.warnings.some((w) => w.includes('img-share.jpg'))).toBe(false);

    const draft = await buildManifestDraft(det, det.assets);
    expect(draft.problems).toEqual([]);
    expect(Object.keys(draft.capabilities.assetSlots)).toContain('home.characters.character-01.art.mb');
  }, 30000);
});

describe('dữ liệu từ API: mock, CDN Hub, ảnh dự phòng', () => {
  it('nhận ra URL CDN Hub CMS, kể cả qua next/image', () => {
    expect(isHubCdnUrl('https://static-cmshub.vtvlive.vn/uploads/a.jpg')).toBe(true);
    expect(isHubCdnUrl('/_next/image?url=https%3A%2F%2Fstatic-cmshub.vtvlive.vn%2Fa.png&w=640')).toBe(true);
    expect(isHubCdnUrl('/assets/images/home/hero/bg-hero.jpg')).toBe(false);
    expect(isHubCdnUrl('https://cdn.khac.vn/a.png')).toBe(false);
  });

  it('hằng FALLBACK_* -> URL ảnh dự phòng; đường dẫn còn viết thẳng chỗ khác thì không tính', () => {
    const code = `
      const DIR = "/assets/images/common";
      const FALLBACK_LOGO = \`\${DIR}/logo-game.png\`;
      const FALLBACK_QR = "/assets/images/layout/side-menu/img-qr.png";
      const LOGO = "/assets/images/common/logo-site.png";
      export const X = () => <img src="/assets/images/layout/side-menu/img-qr.png" />;
    `;
    expect(extractFallbackUrls(code)).toEqual(['/assets/images/common/logo-game.png']);
  });

  it('tầng tĩnh + AssetMap: bỏ mock (thư mục và tham chiếu chỉ từ mock), gắn role fallback', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wp-detector-'));
    const put = async (rel: string, text = '') => {
      await mkdir(dirname(join(dir, rel)), { recursive: true });
      await writeFile(join(dir, rel), text);
    };
    try {
      await put('public/assets/images/home/hero/bg-hero.jpg');
      await put('public/assets/images/home/hero/img-slide-default.png');
      await put('public/assets/images/common/logo-game.png');
      await put('public/assets/images/layout/side-menu/img-qrcode.jpg');
      await put('public/assets/mock/slides/slide-01.png');
      await put('src/app/page.tsx', 'import { Hero } from "@/components/Hero";\nexport default function P() { return <main data-page="home"><Hero /></main>; }');
      await put(
        'src/components/Hero.tsx',
        [
          'const DIR = "/assets/images/home/hero";',
          'const FALLBACK_LOGO = "/assets/images/common/logo-game.png";',
          'export function Hero() {',
          '  return <section data-section="hero" className="bg-[url(/assets/images/home/hero/bg-hero.jpg)]">',
          '    <img src={`${DIR}/img-slide-default.png`} /><img src={logo ?? FALLBACK_LOGO} />',
          '  </section>;',
          '}',
        ].join('\n'),
      );
      await put('src/mocks/data/slides.ts', 'export const slides = [{ image: "/assets/images/layout/side-menu/img-qrcode.jpg" }, { image: "/assets/mock/slides/slide-01.png" }];');

      const det = await detectStatic(dir);
      const byFile = (f: string) => det.assets.find((a) => a.file === f)!;
      expect(byFile('assets/images/home/hero/img-slide-default.png').apiFallback).toBe(true);
      expect(byFile('assets/images/common/logo-game.png').apiFallback).toBe(true);
      expect(byFile('assets/images/home/hero/bg-hero.jpg').apiFallback).toBe(false);
      expect(byFile('assets/images/layout/side-menu/img-qrcode.jpg').placement.bucket).toBe('cms');
      expect(det.warnings.some((w) => w.includes('img-qrcode.jpg') && w.includes('mock'))).toBe(true);

      const map = toAssetMap(det);
      const role = Object.fromEntries(map.slots.map((s) => [s.file, s.role]));
      expect(role).toEqual({
        'assets/images/common/logo-game.png': SLOT_ROLE_FALLBACK,
        'assets/images/home/hero/bg-hero.jpg': 'bg',
        'assets/images/home/hero/img-slide-default.png': SLOT_ROLE_FALLBACK,
      });
      // Detector 0.4.0+: mọi slot có tên hiển thị
      expect(map.detector.version).toBe('0.7.1');
      expect(Object.fromEntries(map.slots.map((s) => [s.key, s.name]))).toEqual({
        'home.hero.bg-hero': 'hero 01 - Nền hero',
        'home.hero.img-slide-default': 'hero 02 - Ảnh slide mặc định',
        'home.hero.logo-game': 'hero 03 - Logo game',
      });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('đặt ảnh cấp trang chỉ khung trang dùng vào layout của trang; favicon/ là document; file không ai dùng vẫn unplaced', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wp-detector-'));
    const put = async (rel: string, text = '') => {
      await mkdir(dirname(join(dir, rel)), { recursive: true });
      await writeFile(join(dir, rel), text);
    };
    try {
      await put('public/assets/images/news/bg-news.jpg');
      await put('public/assets/images/news/bg-unused.jpg');
      await put('public/favicon/apple-touch-icon.png');
      await put('src/app/page.tsx', 'export default function P() { return <main data-page="home"><section data-section="hero" /></main>; }');
      await put('src/components/layout/NewsPageFrame.tsx', 'export const F = () => <div className="bg-[url(/assets/images/news/bg-news.jpg)]" />;');
      const det = await detectStatic(dir);
      const p = (f: string) => det.assets.find((a) => a.file === f)!.placement;
      expect(p('assets/images/news/bg-news.jpg')).toMatchObject({ bucket: 'layout', block: 'news', page: 'news' });
      expect(p('assets/images/news/bg-unused.jpg').bucket).toBe('unplaced');
      expect(p('favicon/apple-touch-icon.png')).toMatchObject({ bucket: 'layout', block: 'document' });
      expect(det.assets.find((a) => a.file === 'assets/images/news/bg-news.jpg')!.slotKey).toBe('layout.news.bg-news');
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('AssetMap có similarGroups: trùng hệt (khác section) -> identical, cùng nội dung PC/MB -> gợi ý, chỉ cùng cỡ -> không gom', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wp-detector-'));
    // Ảnh thật (sharp): khung + "chữ" là vạch trắng theo mẫu. Cùng mẫu = cùng nội dung.
    const png = (pattern: number[], w: number, h: number, fill = '#c62828') => {
      const bars = pattern.map((x, i) => `<rect x="${20 + i * 16}" y="${30 + (x % 3) * 5}" width="${6 + (x % 4) * 2}" height="${20 + x * 4}" fill="#fff"/>`).join('');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="120" viewBox="0 0 320 120"><rect x="2" y="2" width="316" height="116" rx="12" fill="${fill}"/>${bars}</svg>`;
      return sharp(Buffer.from(svg)).resize(w, h, { fit: 'fill' }).png().toBuffer();
    };
    const put = async (rel: string, data: Buffer | string) => {
      await mkdir(dirname(join(dir, rel)), { recursive: true });
      await writeFile(join(dir, rel), data);
    };
    try {
      const apk = await png([1, 2, 3], 200, 60);
      await put('public/assets/images/home/hero/btn-apk.png', apk);
      await put('public/assets/images/layout/side-menu/btn-apk.png', apk);
      await put('public/assets/images/home/hero/btn-ios.png', await png([5, 1, 4, 1, 5, 9, 2], 230, 70));
      await put('public/assets/images/home/hero/btn-pc.png', await png([2, 7, 1, 8, 2, 8, 1], 230, 70));
      await put('public/assets/images/home/hero/btn-fanpage.png', await png([3, 1, 4, 1, 5, 9, 2, 6], 320, 120));
      await put('public/assets/images/home/hero/btn-fanpage--mb.png', await png([3, 1, 4, 1, 5, 9, 2, 6], 310, 116));
      await put('public/assets/images/home/hero/bg-hero.png', await png([], 1920, 1080, '#1e3a5f'));
      await put('src/app/page.tsx', 'export default function P() { return <main data-page="home"><section data-section="hero" /></main>; }');
      const det = await detectStatic(dir);
      expect(det.assets.find((a) => a.file.endsWith('hero/btn-ios.png'))!.perceptualHash).toMatch(/^[0-9a-f]{16}$/);
      const map = toAssetMap(det);
      const groups = (map.similarGroups ?? []).map((g) => ({ keys: [...g.slotKeys].sort(), identical: g.identical }));
      expect(groups).toEqual([
        { keys: ['home.hero.btn-apk', 'layout.side-menu.btn-apk'], identical: true },
        { keys: ['home.hero.btn-fanpage', 'home.hero.btn-fanpage.mb'], identical: false },
      ]);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('runtime: bỏ ảnh trong [data-api-source] và ảnh CDN Hub; [data-api-fallback] gắn ảnh dự phòng', () => {
    const asset = (file: string): DetectedAsset => ({
      file,
      url: `/${file}`,
      mime: 'image/png',
      bytes: 1,
      kind: 'image',
      role: 'img',
      variant: 'all',
      stem: file.split('/').at(-1)!.replace(/\.\w+$/, ''),
      origin: 'template',
      folder: { scope: 'common' },
      slotKey: `shared.${file.length}`,
      references: [],
      usedInSections: [],
      usedInBlocks: [],
      placement: { page: null, section: null, block: null, group: null, bucket: 'shared', method: 'reference', confidence: 0.9, conflicts: [] },
      runtime: [],
      apiFallback: false,
    });
    const det = { assets: [asset('assets/images/common/icon-app.png'), asset('assets/images/common/img-news.png')] } as unknown as StaticDetection;
    const it0 = { via: 'img' as const, top: 0, left: 0, width: 10, height: 10, visible: true, fixed: false, domSection: 'news', domBlock: null, path: '' };
    const base = 'http://localhost:4030';
    const res = mergeRuntime(
      det,
      [
        {
          viewport: { width: 1920, height: 1080 },
          scrollHeight: 1080,
          bands: [],
          sections: [],
          colors: [],
          viewportName: 'pc',
          pagePath: '/',
          items: [
            { ...it0, url: `${base}/assets/images/common/icon-app.png`, apiSource: 'hub:config' },
            { ...it0, url: 'https://static-cmshub.vtvlive.vn/x.jpg' },
            { ...it0, url: `${base}/assets/images/common/img-news.png`, apiSource: 'hub:posts', apiFallback: true },
          ],
        },
      ],
      base,
    );
    expect(res.runtimeOnly.map((r) => r.kind)).toEqual(['api', 'api']);
    const byFile = new Map(res.assets.map((a) => [a.file, a]));
    expect(byFile.get('assets/images/common/icon-app.png')!.runtime).toEqual([]);
    expect(byFile.get('assets/images/common/img-news.png')!.apiFallback).toBe(true);
  });
});
