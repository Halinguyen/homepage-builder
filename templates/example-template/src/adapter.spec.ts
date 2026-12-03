import { mkdtemp, readFile, cp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { runAdapterContract, validateManifest, type AdapterContext } from '@wp/manifest';
import { exampleAdapter } from './adapter.js';

const fixtureDir = join(import.meta.dirname, '../fixtures/source');
const manifest = {
  schemaVersion: 1,
  projectId: 'p1',
  source: { repositoryId: 'r1', commitSha: 'abc1234' },
  assets: { 'home.logo': { objectKey: 'projects/p1/assets/logo.png', mimeType: 'image/png' } },
  content: { 'home.title': { value: 'Xin chào' } },
  theme: { colors: { primary: '#D97706' } },
  styles: { customCss: '.hero{color:red}' },
  metadata: { home: { title: 'Trang chủ' } },
};
const ctx: AdapterContext = { projectId: 'p1', readAsset: async () => new Uint8Array([1, 2, 3]), log: () => undefined };

const tmp: string[] = [];
afterEach(async () => {
  await Promise.all(tmp.splice(0).map((d) => rm(d, { recursive: true, force: true })));
});

describe('example adapter', () => {
  it('qua adapter contract test dùng chung', async () => {
    const checks = await runAdapterContract(exampleAdapter, { sourceDir: fixtureDir, validManifest: manifest, ctx });
    const failed = checks.filter((c) => !c.ok);
    expect(failed).toEqual([]);
  });

  it('analyze nhận diện next + pnpm và liệt kê public/', async () => {
    const a = await exampleAdapter.analyze(fixtureDir);
    expect(a.framework).toBe('next');
    expect(a.packageManager).toBe('pnpm');
    expect(a.assets.map((x) => x.path)).toContain('public/logo.png');
  });

  it('apply ghi theme, content và asset vào workspace, không đụng source gốc', async () => {
    const work = await mkdtemp(join(tmpdir(), 'wp-adapter-'));
    tmp.push(work);
    await cp(fixtureDir, work, { recursive: true });
    const v = validateManifest(manifest);
    if (!v.ok) throw new Error('manifest fixture sai');

    const r = await exampleAdapter.apply(work, v.manifest, ctx);
    expect(r.filesChanged).toContain('public/assets/home.logo.png');
    expect(await readFile(join(work, 'public/customization.css'), 'utf8')).toContain('--brand-primary: #D97706;');
    expect(JSON.parse(await readFile(join(work, 'public/customization.json'), 'utf8')).content['home.title']).toBe('Xin chào');
    // fixture gốc không bị sửa
    await expect(readFile(join(fixtureDir, 'public/customization.css'))).rejects.toThrow();
  });
});
