import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { runAdapterContract, validateManifest, type AdapterContext, type ProjectManifest } from '@wp/manifest';
import { buildDefinition } from './build-definition.js';
import { CUSTOMIZATION_END, CUSTOMIZATION_START, createStandardAdapter, withCustomizationBlock } from './adapter.js';
import { loadStandardDefinitions, standardAdapters } from './index.js';

const templatesRoot = join(import.meta.dirname, '../../../templates');
const definitions = loadStandardDefinitions();
const t030 = definitions.find((d) => d.key === 't030-giang-ho-ky-ngo')!;
const ctx: AdapterContext = { projectId: 'p1', readAsset: async () => new Uint8Array([9, 9, 9]), log: () => undefined };

function manifestOf(partial: Partial<ProjectManifest>): ProjectManifest {
  const v = validateManifest({
    schemaVersion: 1,
    projectId: 'p1',
    source: { repositoryId: 'r1', commitSha: 'abc1234' },
    assets: {},
    content: {},
    theme: { colors: {} },
    styles: { customCss: '' },
    metadata: {},
    ...partial,
  });
  if (!v.ok) throw new Error(JSON.stringify(v.problems));
  return v.manifest;
}

const tmp: string[] = [];
afterEach(async () => {
  await Promise.all(tmp.splice(0).map((d) => rm(d, { recursive: true, force: true })));
});

describe('định nghĩa t0xx', () => {
  it('có đủ 8 template, key trùng thư mục, adapter nạp được', () => {
    expect(definitions.map((d) => d.key)).toHaveLength(8);
    expect(standardAdapters.map((a) => a.key)).toEqual(definitions.map((d) => d.key));
    for (const d of definitions) {
      expect(Object.keys(d.slots).length).toBeGreaterThan(20);
      expect(d.themeTokens.length).toBeGreaterThan(0);
    }
  });

  // Định nghĩa được commit; template đổi file mà quên `generate` thì test này đỏ.
  it.each(definitions.map((d) => d.key))('%s khớp kết quả detector hiện tại', async (key) => {
    const dir = join(templatesRoot, key);
    if (!existsSync(dir)) return;
    const fresh = await buildDefinition(dir);
    expect(fresh).toEqual(definitions.find((d) => d.key === key));
  });

  it.each(definitions.map((d) => d.key))('%s qua adapter contract test dùng chung', async (key) => {
    const dir = join(templatesRoot, key);
    if (!existsSync(dir)) return;
    const def = definitions.find((d) => d.key === key)!;
    const [slot, s] = Object.entries(def.slots)[0]!;
    const manifest = manifestOf({
      assets: { [slot]: { objectKey: 'projects/p1/assets/a', mimeType: s.acceptedMime[0] as 'image/png' } },
      theme: { colors: { [def.themeTokens[0]!]: '#112233' } },
    });
    const checks = await runAdapterContract(createStandardAdapter(def), { sourceDir: dir, validManifest: manifest, ctx });
    expect(checks.filter((c) => !c.ok)).toEqual([]);
    const analysis = await createStandardAdapter(def).analyze(dir);
    expect(analysis.framework).toBe('next');
    expect(analysis.warnings).toEqual([]);
  });
});

describe('validateManifest', () => {
  const adapter = createStandardAdapter(t030);

  it('từ chối content, metadata, token màu lạ và MIME sai (v1 chưa hỗ trợ content/metadata)', async () => {
    const r = await adapter.validateManifest(
      manifestOf({
        assets: { 'home.hero.bg-hero.mb': { objectKey: 'projects/p1/assets/a', mimeType: 'image/gif' } },
        content: { 'home.title': { value: 'x' } },
        metadata: { home: { title: 'x' } },
        theme: { colors: { khongco: '#000000' } },
      }),
      ctx,
    );
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.problems.map((p) => p.path).sort()).toEqual(['assets.home.hero.bg-hero.mb.mimeType', 'content.home.title', 'metadata.home', 'theme.colors.khongco']);
    }
  });
});

describe('apply', () => {
  async function workspace(): Promise<string> {
    const dir = await mkdtemp(join(tmpdir(), 'wp-std-'));
    tmp.push(dir);
    const file = t030.slots['home.hero.bg-hero.mb']!.file;
    await mkdir(join(dir, 'public', file, '..'), { recursive: true });
    await writeFile(join(dir, 'public', file), 'goc');
    await mkdir(join(dir, 'src/app'), { recursive: true });
    await writeFile(join(dir, 'src/app/globals.css'), '@import "tailwindcss";\n@theme {\n  --color-gold: #ffcc00;\n}\n');
    return dir;
  }

  it('ghi ảnh vào đúng file gốc của slot và thêm khối màu + custom CSS sau @theme', async () => {
    const dir = await workspace();
    const adapter = createStandardAdapter(t030);
    const file = t030.slots['home.hero.bg-hero.mb']!.file;
    const manifest = manifestOf({
      assets: { 'home.hero.bg-hero.mb': { objectKey: 'projects/p1/assets/a', mimeType: 'image/png' } },
      theme: { colors: { gold: '#112233' }, fontFamily: 'Roboto' },
      styles: { customCss: '.x{color:red}' },
    });
    const r = await adapter.apply(dir, manifest, ctx);

    expect(r.filesChanged).toEqual([`public/${file}`, 'src/app/globals.css']);
    expect([...(await readFile(join(dir, 'public', file)))]).toEqual([9, 9, 9]);
    const css = await readFile(join(dir, 'src/app/globals.css'), 'utf8');
    expect(css.indexOf('@theme')).toBeLessThan(css.indexOf(CUSTOMIZATION_START));
    expect(css).toContain(':root {\n  --color-gold: #112233;\n}');
    expect(css).toContain('.x{color:red}');
    expect(r.warnings.some((w) => w.includes('fontFamily'))).toBe(true);
    // Slot gốc là .webp/.jpg nhưng tải PNG: vẫn ghi, có cảnh báo.
    if (!file.endsWith('.png')) expect(r.warnings.some((w) => w.startsWith('home.hero.bg-hero.mb'))).toBe(true);

    // Chạy lại: thay khối cũ, không nhân đôi; manifest rỗng thì bỏ khối.
    await adapter.apply(dir, manifest, ctx);
    const again = await readFile(join(dir, 'src/app/globals.css'), 'utf8');
    expect(again).toBe(css);
    await adapter.apply(dir, manifestOf({}), ctx);
    expect(await readFile(join(dir, 'src/app/globals.css'), 'utf8')).not.toContain(CUSTOMIZATION_START);
  });

  it('withCustomizationBlock giữ phần CSS sau khối cũ', () => {
    const css = `a{}\n\n${CUSTOMIZATION_START}\n:root{}\n${CUSTOMIZATION_END}\nb{}\n`;
    expect(withCustomizationBlock(css, null)).toBe('a{}\nb{}\n');
  });

  it('từ chối định nghĩa có file thoát khỏi public/', async () => {
    const dir = await workspace();
    const bad = createStandardAdapter({ ...t030, slots: { x: { file: '../../etc/passwd', acceptedMime: ['image/png'], description: '' } } });
    await expect(bad.apply(dir, manifestOf({ assets: { x: { objectKey: 'projects/p1/assets/a', mimeType: 'image/png' } } }), ctx)).rejects.toThrow('ngoài workspace');
  });
});
