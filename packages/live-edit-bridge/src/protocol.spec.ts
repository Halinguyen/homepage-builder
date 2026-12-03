import { describe, expect, it } from 'vitest';
import { allowFraming, injectBridge } from './inject.js';
import {
  apiZoneLabel,
  cssUrls,
  editZoneOf,
  isBridgeMessage,
  isHubCdnUrl,
  isParentMessage,
  LABEL_API_HUB,
  LIVE_EDIT_NS,
  publicFileOfUrl,
  slotLabel,
  srcsetUrls,
} from './protocol.js';

const page = 'http://localhost:4130/tin-tuc';

describe('publicFileOfUrl', () => {
  it.each([
    ['/assets/images/home/hero/bg-hero--pc.jpg', 'assets/images/home/hero/bg-hero--pc.jpg'],
    ['http://localhost:4130/assets/a%20b.png?v=1', 'assets/a b.png'],
    ['/_next/image?url=%2Fassets%2Fimages%2Fx.webp&w=1920&q=75', 'assets/images/x.webp'],
    ['https://cdn.khac.vn/assets/x.png', null],
    ['/_next/static/media/font.woff2', null],
    ['/_next/image?url=https%3A%2F%2Fcdn.khac.vn%2Fx.png&w=64&q=75', null],
    ['data:image/png;base64,AAAA', null],
    ['https://static-cmshub.vtvlive.vn/uploads/a.jpg', null],
    ['/_next/image?url=https%3A%2F%2Fstatic-cmshub.vtvlive.vn%2Fa.jpg&w=640&q=75', null],
  ])('%s -> %s', (raw, file) => {
    expect(publicFileOfUrl(raw, page)).toBe(file);
  });
});

describe('cssUrls', () => {
  it('lấy mọi url() trong background-image', () => {
    expect(cssUrls('url("http://x/a.png"), linear-gradient(red, blue), url(b.jpg)')).toEqual(['http://x/a.png', 'b.jpg']);
  });
});

describe('srcsetUrls', () => {
  it('bỏ mô tả, tách theo dấu phẩy giữa các ứng viên', () => {
    expect(srcsetUrls('/a.png 1x, /b.png 2x')).toEqual(['/a.png', '/b.png']);
    expect(srcsetUrls(' /a.png, /b.png 640w ,, /c.png,')).toEqual(['/a.png', '/b.png', '/c.png']);
    expect(srcsetUrls(null)).toEqual([]);
  });

  it('không cắt dấu phẩy bên trong URL (data: URL ảnh thay)', () => {
    expect(srcsetUrls('data:image/png;base64,iVBOR=')).toEqual(['data:image/png;base64,iVBOR=']);
    expect(srcsetUrls('data:image/png;base64,AA 1x, /b.png 2x')).toEqual(['data:image/png;base64,AA', '/b.png']);
  });
});

describe('kiểm message', () => {
  it('chỉ nhận đúng ns và hình dạng', () => {
    expect(isBridgeMessage({ ns: LIVE_EDIT_NS, type: 'select', key: 'a' })).toBe(true);
    expect(isBridgeMessage({ ns: 'khac', type: 'select', key: 'a' })).toBe(false);
    expect(isBridgeMessage({ ns: LIVE_EDIT_NS, type: 'select' })).toBe(false);
    expect(isBridgeMessage({ ns: LIVE_EDIT_NS, type: 'drop-file', key: 'a', file: 'khong-phai-file' })).toBe(false);
    expect(isBridgeMessage({ ns: LIVE_EDIT_NS, type: 'init', slots: [], overrides: {}, editing: true })).toBe(false);
    expect(isParentMessage({ ns: LIVE_EDIT_NS, type: 'init', slots: [], overrides: {}, editing: true, selected: null })).toBe(true);
    expect(isParentMessage({ ns: LIVE_EDIT_NS, type: 'select', key: null, reveal: false })).toBe(true);
    expect(isParentMessage(null)).toBe(false);
  });
});

describe('dev proxy', () => {
  it('chèn script (origin editor ở query) trước </head>; chỉ lấy origin, không để lọt ký tự đóng thẻ', () => {
    const out = injectBridge('<html><head><title>x</title></head><body></body></html>', { parentOrigin: 'http://localhost:7000/a"><script>' });
    expect(out).toContain('<script type="module" src="/__wp/bridge.js?parent=http%3A%2F%2Flocalhost%3A7000" data-wp-live-edit></script></head>');
    expect(injectBridge('<body class="x">hi', { parentOrigin: 'http://a' })).toMatch(/^<body class="x"><script/);
  });

  it('bỏ X-Frame-Options, thay frame-ancestors bằng origin editor', () => {
    const h = allowFraming({ 'x-frame-options': 'DENY', 'content-security-policy': "default-src 'self'; frame-ancestors 'none'", 'content-type': 'text/html' }, 'http://localhost:7000');
    expect(h['x-frame-options']).toBeUndefined();
    expect(h['content-security-policy']).toEqual(["default-src 'self'; frame-ancestors 'self' http://localhost:7000"]);
    expect(allowFraming({}, 'http://e')['content-security-policy']).toBe("frame-ancestors 'self' http://e");
  });
});

/** Phần tử giả: `attrs` của chính nó và các tổ tiên (gần -> xa); `closest` khớp selector `[data-x]`. */
function fakeEl(chain: Record<string, string>[]) {
  const node = (i: number): { closest(sel: string): ReturnType<typeof node> | null; getAttribute(n: string): string | null } => ({
    getAttribute: (n) => chain[i]?.[n] ?? null,
    closest(sel) {
      const name = /^\[([\w-]+)\]$/.exec(sel)?.[1];
      for (let j = i; j < chain.length; j++) if (name && name in chain[j]!) return node(j);
      return null;
    },
  });
  return node(0);
}

describe('vùng không sửa: widget SDK, dữ liệu API, ảnh dự phòng', () => {
  it('phân vùng theo marker', () => {
    expect(editZoneOf(fakeEl([{}, { 'data-section': 'news' }]))).toEqual({ zone: 'template' });
    expect(editZoneOf(fakeEl([{}, { 'data-vplay-widget': '' }]))).toEqual({ zone: 'third-party' });
    expect(editZoneOf(fakeEl([{}, { 'data-api-source': 'hub:posts' }, { 'data-section': 'news' }]))).toEqual({ zone: 'api', source: 'hub:posts' });
    // Ảnh dự phòng trong vùng API vẫn là phần tử của template (slot)
    expect(editZoneOf(fakeEl([{ 'data-api-fallback': '' }, { 'data-api-source': 'hub:slides' }]))).toEqual({ zone: 'template' });
    // Widget SDK thắng mọi marker khác
    expect(editZoneOf(fakeEl([{ 'data-api-fallback': '' }, { 'data-vplay-widget': '' }])).zone).toBe('third-party');
  });

  it('nhãn vùng API và slot dự phòng', () => {
    expect(apiZoneLabel('hub:posts')).toBe(LABEL_API_HUB);
    expect(apiZoneLabel('hub:config')).toBe('Dữ liệu từ Hub — sửa trong CMS');
    expect(apiZoneLabel('ranking')).not.toBe(LABEL_API_HUB);
    expect(slotLabel({ key: 'home.news.img-post-default', role: 'fallback' })).toBe('home.news.img-post-default · Ảnh dự phòng');
    expect(slotLabel({ key: 'home.hero.bg-hero', role: 'bg' })).toBe('home.hero.bg-hero');
    expect(slotLabel({ key: 'k' })).toBe('k');
    // Nhóm đã gộp
    expect(slotLabel({ key: 'home.hero.btn-apk', name: 'hero 01 - Nút APK', groupId: 'mg-1', groupSize: 4 })).toBe('hero 01 - Nút APK (nhóm ×4)');
    expect(slotLabel({ key: 'k', name: 'x 01 - Ảnh', role: 'fallback', groupId: 'sg-1', groupSize: 2 })).toBe('x 01 - Ảnh (nhóm ×2) · Ảnh dự phòng');
    expect(slotLabel({ key: 'k', groupId: null, groupSize: 3 })).toBe('k');
    // Có tên hiển thị thì nhãn dùng tên
    expect(slotLabel({ key: 'home.hero.bg-hero', name: 'hero 01 - Nền hero', role: 'bg' })).toBe('hero 01 - Nền hero');
    expect(slotLabel({ key: 'shared.img-post-default', name: 'shared 02 - Ảnh bài viết', role: 'fallback' })).toBe('shared 02 - Ảnh bài viết · Ảnh dự phòng');
  });

  it('URL CDN Hub CMS', () => {
    expect(isHubCdnUrl('https://static-cmshub.vtvlive.vn/a.png')).toBe(true);
    expect(isHubCdnUrl('/assets/images/a.png', page)).toBe(false);
  });

  it('init mang role của slot vẫn hợp lệ', () => {
    expect(isParentMessage({ ns: LIVE_EDIT_NS, type: 'init', slots: [{ key: 'a', file: 'assets/a.png', kind: 'image', role: 'fallback' }], overrides: {}, editing: true, selected: null })).toBe(true);
  });
});
