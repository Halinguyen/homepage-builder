import { describe, expect, it } from 'vitest';
import { checkCustomCss } from './css-policy.js';
import { validateManifest } from './validate.js';

const valid = () => ({
  schemaVersion: 1,
  projectId: 'p1',
  source: { repositoryId: 'r1', commitSha: 'abc1234' },
  assets: { 'home.logo': { objectKey: 'projects/p1/assets/logo.webp', mimeType: 'image/webp' } },
  content: { 'home.title': { value: 'Game' } },
  theme: { colors: { primary: '#D97706' }, fontFamily: 'Inter' },
  styles: { customCss: '.hero-title { letter-spacing: 0.02em; }' },
  metadata: { home: { title: 'Landing', ogImage: 'projects/p1/assets/og.webp' } },
});

describe('validateManifest', () => {
  it('nhận manifest mẫu của tài liệu', () => {
    expect(validateManifest(valid()).ok).toBe(true);
  });

  it('bắt buộc schemaVersion', () => {
    const { schemaVersion: _, ...rest } = valid();
    const r = validateManifest(rest);
    expect(r.ok).toBe(false);
  });

  it('từ chối schemaVersion chưa hỗ trợ', () => {
    const r = validateManifest({ ...valid(), schemaVersion: 99 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.problems[0]?.path).toBe('schemaVersion');
  });

  it('commit SHA phải là hex, không phải tên branch', () => {
    expect(validateManifest({ ...valid(), source: { repositoryId: 'r', commitSha: 'main' } }).ok).toBe(false);
  });

  it.each(['../etc/passwd', '/abs/path.png', 'https://evil.test/a.png', 'a\\b.png', 'file:x.png'])('chặn objectKey %s', (key) => {
    const m = valid();
    m.assets['home.logo'] = { objectKey: key, mimeType: 'image/webp' };
    expect(validateManifest(m).ok).toBe(false);
  });

  it('chặn MIME ngoài allowlist', () => {
    const m = valid();
    m.assets['home.logo'] = { objectKey: 'a/b.exe', mimeType: 'application/x-msdownload' as never };
    expect(validateManifest(m).ok).toBe(false);
  });

  it('chặn màu sai định dạng', () => {
    const m = valid();
    m.theme.colors = { primary: 'red' };
    expect(validateManifest(m).ok).toBe(false);
  });

  it('chặn khoá content sai dạng', () => {
    const m = valid();
    (m.content as Record<string, unknown>)['Bad Key!'] = { value: 'x' };
    expect(validateManifest(m).ok).toBe(false);
  });

  it('áp dụng CSS policy', () => {
    const m = valid();
    m.styles.customCss = '@import url(https://evil.test/x.css);';
    const r = validateManifest(m);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.problems.some((p) => p.path === 'styles.customCss')).toBe(true);
  });

  it('điền mặc định cho phần vắng mặt', () => {
    const r = validateManifest({ schemaVersion: 1, projectId: 'p', source: { repositoryId: 'r', commitSha: 'abcdef1' } });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.manifest.assets).toEqual({});
  });
});

describe('slotGroups (nhóm slot đã gộp)', () => {
  it('optional: manifest cũ không có vẫn hợp lệ; có thì giữ nguyên', () => {
    const old = validateManifest(valid());
    expect(old.ok && old.manifest.slotGroups).toBeUndefined();
    const r = validateManifest({ ...valid(), slotGroups: { merged: [{ id: 'mg-1', slotKeys: ['home.a', 'home.b'] }] } });
    expect(r.ok && r.manifest.slotGroups).toEqual({ merged: [{ id: 'mg-1', slotKeys: ['home.a', 'home.b'] }], dismissedIdentical: [] });
  });

  it('một slot không thuộc hai nhóm; id không trùng; nhóm ít nhất 2 slot', () => {
    const bad = (merged: unknown) => validateManifest({ ...valid(), slotGroups: { merged } });
    expect(bad([{ id: 'mg-1', slotKeys: ['home.a', 'home.b'] }, { id: 'mg-2', slotKeys: ['home.b', 'home.c'] }]).ok).toBe(false);
    expect(bad([{ id: 'mg-1', slotKeys: ['home.a', 'home.b'] }, { id: 'mg-1', slotKeys: ['home.c', 'home.d'] }]).ok).toBe(false);
    expect(bad([{ id: 'mg-1', slotKeys: ['home.a'] }]).ok).toBe(false);
    expect(bad([{ id: 'MG 1', slotKeys: ['home.a', 'home.b'] }]).ok).toBe(false);
  });
});

describe('checkCustomCss', () => {
  it('cho CSS thường và url tương đối', () => {
    expect(checkCustomCss('.a{background:url(/img/a.png)} .b{color:red}')).toEqual([]);
  });

  it.each([
    ['@import "x.css";'],
    ['@im/**/port "x.css";'],
    ['@\\69mport "x.css";'],
    ['.a{background:url(https://evil.test/a.png)}'],
    ['.a{background:url("//evil.test/a.png")}'],
    ['.a{width:expression(alert(1))}'],
    ['.a{-moz-binding:url(x)}'],
    ['.a{background:url(javascript:alert(1))}'],
  ])('chặn %s', (css) => {
    expect(checkCustomCss(css).length).toBeGreaterThan(0);
  });

  it('chặn CSS quá lớn', () => {
    expect(checkCustomCss('a'.repeat(70 * 1024)).length).toBeGreaterThan(0);
  });

  it('cho data:image', () => {
    expect(checkCustomCss('.a{background:url(data:image/png;base64,AAAA)}')).toEqual([]);
  });
});
