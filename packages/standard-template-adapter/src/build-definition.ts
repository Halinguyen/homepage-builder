import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { DETECTOR_NAME, DETECTOR_VERSION, detectStatic, toAssetMap } from '@wp/asset-detector';
import type { AssetMapSlot } from '@wp/contracts';
import type { StandardTemplateDefinition } from './definition.js';

/** Chỉ dùng lúc sinh định nghĩa và trong test lệch; API/worker không import file này (không kéo detector vào runtime). */
async function envKeys(templateDir: string): Promise<string[]> {
  const text = await readFile(join(templateDir, '.env.example'), 'utf8').catch(() => '');
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => l.slice(0, l.indexOf('=')).trim());
}

function describe(s: AssetMapSlot): string {
  const where = s.section ?? s.block ?? s.bucket;
  const size = s.width && s.height ? `${s.width}x${s.height}` : '';
  return [where, s.group, s.role, s.variant === 'all' ? '' : s.variant, size].filter(Boolean).join(' · ');
}

export const THEME_CSS_FILE = 'src/app/globals.css';

/** Định nghĩa template từ kết quả detector tĩnh; slot lấy từ `toAssetMap`, cùng nguồn với API `/slots`. */
export async function buildDefinition(templateDir: string): Promise<StandardTemplateDefinition> {
  const det = await detectStatic(templateDir);
  const map = toAssetMap(det);
  const tokens = [...new Set(det.colors.filter((c) => c.token).map((c) => c.token!))];
  const npm = ['npm', 'run'];
  return {
    key: det.templateKey,
    generatedBy: { detector: DETECTOR_NAME, detectorVersion: DETECTOR_VERSION },
    framework: 'next',
    buildCommand: [...npm, 'build'],
    startCommand: [...npm, 'start'],
    requiredEnv: await envKeys(templateDir),
    themeCssFile: THEME_CSS_FILE,
    themeTokens: tokens,
    slots: Object.fromEntries(map.slots.map((s) => [s.key, { file: s.file, acceptedMime: s.acceptedMime, ...(s.name ? { label: s.name } : {}), description: describe(s) }])),
  };
}
