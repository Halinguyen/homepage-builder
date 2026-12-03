import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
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
import type { StandardTemplateDefinition } from './definition.js';

/** Phiên bản code adapter chung; đổi khi cách `apply`/`validate` thay đổi. */
export const STANDARD_ADAPTER_VERSION = '0.1.0';

export const CUSTOMIZATION_START = '/* wp:customization:start (sinh tự động, không sửa tay) */';
export const CUSTOMIZATION_END = '/* wp:customization:end */';

const MIME_BY_EXT: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

export function capabilitiesOf(def: StandardTemplateDefinition): TemplateCapabilities {
  return {
    framework: def.framework,
    buildCommand: def.buildCommand,
    startCommand: def.startCommand,
    requiredEnv: def.requiredEnv,
    assetSlots: Object.fromEntries(Object.entries(def.slots).map(([k, s]) => [k, { acceptedMime: s.acceptedMime, description: s.label ? `${s.label} · ${s.description}` : s.description }])),
    // v1 chưa áp dụng content/metadata (ADR 0004): khai báo rỗng để validate từ chối thay vì lặng lẽ bỏ qua.
    contentKeys: [],
    themeTokens: def.themeTokens,
    metadataTargets: [],
    supportsCustomCss: true,
    supportsLocales: false,
    healthCheckPath: '/',
  };
}

/** Đường dẫn tuyệt đối trong `root`; từ chối mọi đường dẫn thoát ra ngoài. */
function inside(root: string, rel: string): string {
  const base = resolve(root);
  const abs = resolve(base, rel);
  if (abs !== base && !abs.startsWith(base + sep)) throw new Error(`Đường dẫn ngoài workspace: ${rel}`);
  return abs;
}

async function safeWrite(root: string, rel: string, data: string | Uint8Array): Promise<string> {
  const abs = inside(root, rel);
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, data);
  return rel;
}

async function walk(dir: string, root: string, out: TemplateAnalysis['assets']): Promise<void> {
  for (const e of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const abs = join(dir, e.name);
    if (e.isDirectory()) await walk(abs, root, out);
    else if (e.isFile()) out.push({ path: relative(root, abs).split(sep).join('/'), sizeBytes: (await stat(abs)).size });
  }
}

/** Bỏ khối tuỳ biến cũ (nếu có) rồi thêm khối mới vào cuối; chạy lại nhiều lần cho cùng kết quả. */
export function withCustomizationBlock(css: string, block: string | null): string {
  const start = css.indexOf(CUSTOMIZATION_START);
  const end = css.indexOf(CUSTOMIZATION_END);
  let base = css;
  if (start !== -1 && end > start) base = css.slice(0, start).trimEnd() + '\n' + css.slice(end + CUSTOMIZATION_END.length).trimStart();
  base = base.trimEnd() + '\n';
  return block ? `${base}\n${CUSTOMIZATION_START}\n${block.trim()}\n${CUSTOMIZATION_END}\n` : base;
}

function customizationCss(manifest: ProjectManifest): string | null {
  const vars = Object.entries(manifest.theme.colors).map(([token, value]) => `  --color-${token}: ${value};`);
  const parts: string[] = [];
  // Khối không thuộc @layer nên thắng biến do `@theme` (Tailwind 4) sinh ra trong layer theme.
  if (vars.length > 0) parts.push(`:root {\n${vars.join('\n')}\n}`);
  if (manifest.styles.customCss.trim()) parts.push(manifest.styles.customCss.trim());
  return parts.length > 0 ? parts.join('\n\n') : null;
}

/**
 * Adapter cho một template `t0xx` theo STANDARD.md. Chỉ đọc/ghi file trong `sourceDir`,
 * không chạy script của source, không truy cập DB (KIEN_TRUC 7.3).
 */
export function createStandardAdapter(def: StandardTemplateDefinition): TemplateAdapter {
  const capabilities = capabilitiesOf(def);

  return {
    key: def.key,
    version: STANDARD_ADAPTER_VERSION,
    capabilities,

    async analyze(sourceDir: string): Promise<TemplateAnalysis> {
      const warnings: string[] = [];
      let framework: string | null = null;
      try {
        const pkg = JSON.parse(await readFile(join(sourceDir, 'package.json'), 'utf8')) as { dependencies?: Record<string, string> };
        framework = 'next' in (pkg.dependencies ?? {}) ? 'next' : null;
        if (!framework) warnings.push('Không thấy dependency `next`');
      } catch {
        warnings.push('Không đọc được package.json');
      }
      const exists = (f: string) => stat(join(sourceDir, f)).then(() => true, () => false);
      const packageManager = (await exists('pnpm-lock.yaml')) ? 'pnpm' : (await exists('package-lock.json')) ? 'npm' : (await exists('yarn.lock')) ? 'yarn' : null;

      const assets: TemplateAnalysis['assets'] = [];
      await walk(join(sourceDir, 'public'), sourceDir, assets);
      const present = new Set(assets.map((a) => a.path));
      const missing = Object.entries(def.slots).filter(([, s]) => !present.has(`public/${s.file}`));
      if (missing.length > 0) {
        warnings.push(`${missing.length} slot không có file trong source (định nghĩa lệch commit?): ${missing.slice(0, 5).map(([k]) => k).join(', ')}${missing.length > 5 ? ', …' : ''}`);
      }
      if (!(await exists(def.themeCssFile))) warnings.push(`Không thấy ${def.themeCssFile}`);
      return { framework, packageManager, assets, warnings };
    },

    async validateManifest(manifest: ProjectManifest): Promise<AdapterValidation> {
      const problems = validateAgainstCapabilities(manifest, capabilities);
      return problems.length > 0 ? { ok: false, problems } : { ok: true };
    },

    async apply(sourceDir: string, manifest: ProjectManifest, ctx: AdapterContext): Promise<ApplyResult> {
      const filesChanged: string[] = [];
      const warnings: string[] = [];

      for (const [key, asset] of Object.entries(manifest.assets)) {
        const slot = def.slots[key];
        if (!slot) {
          warnings.push(`Bỏ qua slot không có trong định nghĩa: ${key}`);
          continue;
        }
        // Giữ tên file gốc để code template không phải sửa; trình duyệt nhận dạng ảnh theo nội dung.
        const originalMime = MIME_BY_EXT[extname(slot.file).toLowerCase()];
        if (originalMime && originalMime !== asset.mimeType) warnings.push(`${key}: ghi ${asset.mimeType} vào ${slot.file}`);
        filesChanged.push(await safeWrite(sourceDir, `public/${slot.file}`, await ctx.readAsset(asset.objectKey)));
      }

      const cssPath = inside(sourceDir, def.themeCssFile);
      const css = await readFile(cssPath, 'utf8').catch(() => null);
      const block = customizationCss(manifest);
      if (css === null) {
        if (block) warnings.push(`Không thấy ${def.themeCssFile}: bỏ qua màu và custom CSS`);
      } else {
        const next = withCustomizationBlock(css, block);
        if (next !== css) filesChanged.push(await safeWrite(sourceDir, def.themeCssFile, next));
      }

      if (manifest.theme.fontFamily) warnings.push('theme.fontFamily chưa được hỗ trợ với template t0xx: bỏ qua');
      ctx.log(`apply ${def.key}: ${filesChanged.length} file`);
      return { filesChanged, warnings };
    },
  };
}
