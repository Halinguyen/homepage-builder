import { z } from 'zod';
import { checkCustomCss } from './css-policy.js';
import { migrateManifest, UnsupportedSchemaVersionError } from './migrations.js';
import { CURRENT_SCHEMA_VERSION, LIMITS, manifestV1Schema, type ProjectManifest } from './schema.js';

export interface ManifestProblem {
  path: string;
  message: string;
}

export type ValidationResult =
  | { ok: true; manifest: ProjectManifest; migratedFrom?: number }
  | { ok: false; problems: ManifestProblem[] };

const fromZod = (error: z.ZodError): ManifestProblem[] =>
  error.issues.map((i) => ({ path: i.path.map(String).join('.'), message: i.message }));

/**
 * Validate manifest theo `schemaVersion`; tự migrate lên phiên bản hiện hành nếu cũ.
 * Chạy trước khi persist và trước khi apply (KIEN_TRUC 7.2).
 */
export function validateManifest(input: unknown): ValidationResult {
  if (typeof input !== 'object' || input === null || !('schemaVersion' in input)) {
    return { ok: false, problems: [{ path: 'schemaVersion', message: 'Bắt buộc có schemaVersion' }] };
  }

  let current: unknown = input;
  let migratedFrom: number | undefined;
  const version = (input as { schemaVersion: unknown }).schemaVersion;
  try {
    if (typeof version === 'number' && version !== CURRENT_SCHEMA_VERSION) {
      current = migrateManifest(input, version);
      migratedFrom = version;
    }
  } catch (err) {
    if (err instanceof UnsupportedSchemaVersionError) {
      return { ok: false, problems: [{ path: 'schemaVersion', message: err.message }] };
    }
    throw err;
  }

  const parsed = manifestV1Schema.safeParse(current);
  if (!parsed.success) return { ok: false, problems: fromZod(parsed.error) };

  const m = parsed.data;
  const problems: ManifestProblem[] = [];
  if (Object.keys(m.assets).length > LIMITS.maxAssets) problems.push({ path: 'assets', message: `Tối đa ${LIMITS.maxAssets} asset` });
  if (Object.keys(m.content).length > LIMITS.maxContentKeys) problems.push({ path: 'content', message: `Tối đa ${LIMITS.maxContentKeys} khoá nội dung` });
  if (Object.keys(m.metadata).length > LIMITS.maxMetadataPages) problems.push({ path: 'metadata', message: `Tối đa ${LIMITS.maxMetadataPages} trang` });
  if (m.slotGroups) {
    const owner = new Map<string, string>();
    const ids = new Set<string>();
    m.slotGroups.merged.forEach((g, i) => {
      if (ids.has(g.id)) problems.push({ path: `slotGroups.merged.${i}.id`, message: `Trùng id nhóm ${g.id}` });
      ids.add(g.id);
      for (const k of g.slotKeys) {
        if (owner.has(k)) problems.push({ path: `slotGroups.merged.${i}.slotKeys`, message: `Slot ${k} đã thuộc nhóm ${owner.get(k)}` });
        else owner.set(k, g.id);
      }
    });
  }
  for (const p of checkCustomCss(m.styles.customCss)) problems.push({ path: 'styles.customCss', message: p.message });

  return problems.length > 0 ? { ok: false, problems } : { ok: true, manifest: m, migratedFrom };
}
