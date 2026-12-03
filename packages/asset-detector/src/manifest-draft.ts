import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  ALLOWED_ASSET_MIME,
  validateAgainstCapabilities,
  validateManifest,
  type ManifestProblem,
  type ProjectManifest,
  type TemplateCapabilities,
} from '@wp/manifest';
import type { DetectedAsset, StaticDetection } from './types.js';

const IMAGE_MIME = ['image/webp', 'image/png', 'image/jpeg', 'image/avif'];
const ALLOWED = new Set<string>(ALLOWED_ASSET_MIME);

/** Chỉ asset của template (không CMS, không font, không hiệu ứng) và có MIME manifest cho phép mới thành slot thay được. */
export const isSlot = (a: DetectedAsset) => (a.origin === 'template' || a.origin === 'effect') && ALLOWED.has(a.mime) && a.kind !== 'font';

export function acceptedMime(a: DetectedAsset): string[] {
  if (a.kind === 'video') return ['video/mp4', 'video/webm'];
  // PNG/WebP/SVG có thể cần nền trong suốt: không nhận JPEG cho slot đó
  const transparent = a.mime === 'image/png' || a.mime === 'image/webp' || a.mime === 'image/svg+xml' || a.mime === 'image/gif';
  const base = transparent ? IMAGE_MIME.filter((m) => m !== 'image/jpeg') : IMAGE_MIME;
  return [...new Set([a.mime, ...base, ...(a.kind === 'icon' ? ['image/svg+xml'] : [])])];
}

function describe(a: DetectedAsset): string {
  const where = a.placement.section ?? a.placement.block ?? a.placement.bucket;
  const size = a.width && a.height ? `${a.width}x${a.height}` : '';
  return [where, a.placement.group, a.role, a.variant === 'all' ? '' : a.variant, size].filter(Boolean).join(' · ');
}

async function envKeys(templateDir: string): Promise<string[]> {
  const text = await readFile(join(templateDir, '.env.example'), 'utf8').catch(() => '');
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => l.slice(0, l.indexOf('=')).trim());
}

export interface ManifestDraft {
  capabilities: TemplateCapabilities;
  manifest: ProjectManifest;
  problems: ManifestProblem[];
}

/**
 * Sinh `TemplateCapabilities` (khai báo slot cho adapter) và một manifest mặc định trỏ về asset gốc.
 * Manifest chỉ là bản nháp để kiểm tra hợp đồng với `@wp/manifest`; objectKey giả định asset gốc đã được tải lên storage.
 */
export async function buildManifestDraft(det: StaticDetection, assets: DetectedAsset[]): Promise<ManifestDraft> {
  const slots = assets.filter(isSlot);
  const tokens = det.colors.filter((c) => c.token).map((c) => ({ token: c.token!, value: c.value.slice(0, 7) }));
  const pages = new Set(['home']);
  for (const f of det.sourceFiles) if (f.declaredSections.some((s) => s.startsWith('news'))) pages.add('news');

  const capabilities: TemplateCapabilities = {
    framework: 'next',
    buildCommand: ['npm', 'run', 'build'],
    startCommand: ['npm', 'run', 'start'],
    requiredEnv: await envKeys(det.templateDir),
    assetSlots: Object.fromEntries(slots.map((a) => [a.slotKey, { acceptedMime: acceptedMime(a), description: describe(a) }])),
    contentKeys: [],
    themeTokens: tokens.map((t) => t.token),
    metadataTargets: [...pages],
    supportsCustomCss: true,
    supportsLocales: false,
    healthCheckPath: '/',
  };

  const draft = {
    schemaVersion: 1,
    projectId: `draft-${det.templateKey}`,
    source: { repositoryId: `local:${det.templateKey}`, commitSha: '0000000' },
    assets: Object.fromEntries(slots.map((a) => [a.slotKey, { objectKey: `templates/${det.templateKey}/${a.file}`, mimeType: a.mime }])),
    content: {},
    theme: { colors: Object.fromEntries(tokens.map((t) => [t.token, t.value])) },
    styles: { customCss: '' },
    metadata: {},
  };

  const v = validateManifest(draft);
  if (!v.ok) return { capabilities, manifest: draft as unknown as ProjectManifest, problems: v.problems };
  return { capabilities, manifest: v.manifest, problems: validateAgainstCapabilities(v.manifest, capabilities) };
}
