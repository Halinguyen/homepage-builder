import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import {
  validateAgainstCapabilities,
  type AdapterContext,
  type AdapterValidation,
  type ApplyResult,
  type ProjectManifest,
  type TemplateAdapter,
  type TemplateAnalysis,
  type TemplateCapabilities,
} from '@wp/manifest';

const MIME_EXT: Record<string, string> = {
  'image/webp': '.webp',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/gif': '.gif',
  'image/avif': '.avif',
  'image/svg+xml': '.svg',
};

export const capabilities: TemplateCapabilities = {
  framework: 'next',
  buildCommand: ['pnpm', 'build'],
  startCommand: ['pnpm', 'start'],
  requiredEnv: ['NEXT_PUBLIC_API_URL'],
  assetSlots: {
    'home.logo': { acceptedMime: ['image/webp', 'image/png', 'image/svg+xml'], description: 'Logo trang chủ' },
    'home.hero': { acceptedMime: ['image/webp', 'image/png', 'image/jpeg'], description: 'Ảnh hero' },
  },
  contentKeys: ['home.title', 'home.description'],
  themeTokens: ['primary', 'background'],
  metadataTargets: ['home'],
  supportsCustomCss: true,
  supportsLocales: false,
  healthCheckPath: '/',
};

/** Ghi file trong `root`, từ chối mọi đường dẫn thoát ra ngoài. */
async function safeWrite(root: string, rel: string, data: string | Uint8Array): Promise<string> {
  const abs = resolve(root, rel);
  if (abs !== resolve(root) && !abs.startsWith(resolve(root) + sep)) throw new Error(`Đường dẫn ngoài workspace: ${rel}`);
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, data);
  return rel;
}

/**
 * Adapter mẫu. Chỉ đọc/ghi file trong `sourceDir`, không chạy script của source, không truy cập DB.
 * Theme -> CSS variables, content -> JSON, asset -> `public/assets/<slot>.<ext>`.
 */
export const exampleAdapter: TemplateAdapter = {
  key: 'example-template',
  version: '0.1.0',
  capabilities,

  async analyze(sourceDir: string): Promise<TemplateAnalysis> {
    const warnings: string[] = [];
    let framework: string | null = null;
    try {
      const pkg = JSON.parse(await readFile(join(sourceDir, 'package.json'), 'utf8')) as { dependencies?: Record<string, string> };
      const deps = pkg.dependencies ?? {};
      framework = 'next' in deps ? 'next' : 'vite' in deps ? 'vite' : null;
      if (!framework) warnings.push('Không nhận diện được framework');
    } catch {
      warnings.push('Không đọc được package.json');
    }

    const exists = async (f: string) => stat(join(sourceDir, f)).then(() => true, () => false);
    const packageManager = (await exists('pnpm-lock.yaml')) ? 'pnpm' : (await exists('package-lock.json')) ? 'npm' : (await exists('yarn.lock')) ? 'yarn' : null;

    const assets: TemplateAnalysis['assets'] = [];
    const pub = join(sourceDir, 'public');
    for (const name of await readdir(pub).catch(() => [] as string[])) {
      const s = await stat(join(pub, name));
      if (s.isFile()) assets.push({ path: `public/${name}`, sizeBytes: s.size });
    }
    return { framework, packageManager, assets, warnings };
  },

  async validateManifest(manifest: ProjectManifest): Promise<AdapterValidation> {
    const problems = validateAgainstCapabilities(manifest, capabilities);
    return problems.length > 0 ? { ok: false, problems } : { ok: true };
  },

  async apply(sourceDir: string, manifest: ProjectManifest, ctx: AdapterContext): Promise<ApplyResult> {
    const filesChanged: string[] = [];
    const warnings: string[] = [];

    const vars = Object.entries(manifest.theme.colors).map(([k, v]) => `  --brand-${k}: ${v};`);
    if (manifest.theme.fontFamily) vars.push(`  --brand-font: ${JSON.stringify(manifest.theme.fontFamily)};`);
    const css = `:root {\n${vars.join('\n')}\n}\n\n${manifest.styles.customCss}\n`;
    filesChanged.push(await safeWrite(sourceDir, 'public/customization.css', css));

    const content = Object.fromEntries(Object.entries(manifest.content).map(([k, v]) => [k, v.value]));
    filesChanged.push(await safeWrite(sourceDir, 'public/customization.json', JSON.stringify({ content, metadata: manifest.metadata }, null, 2)));

    for (const [slot, asset] of Object.entries(manifest.assets)) {
      const ext = MIME_EXT[asset.mimeType] ?? extname(asset.objectKey);
      filesChanged.push(await safeWrite(sourceDir, `public/assets/${slot}${ext}`, await ctx.readAsset(asset.objectKey)));
    }
    ctx.log(`apply: ${filesChanged.length} file`);
    return { filesChanged, warnings };
  },
};
