import { readdirSync, readFileSync } from 'node:fs';
import type { TemplateAdapter } from '@wp/manifest';
import { createStandardAdapter } from './adapter.js';
import { DEFINITIONS_DIR, standardTemplateDefinitionSchema, type StandardTemplateDefinition } from './definition.js';

export { capabilitiesOf, createStandardAdapter, STANDARD_ADAPTER_VERSION, withCustomizationBlock } from './adapter.js';
export { DEFINITIONS_DIR, standardTemplateDefinitionSchema, type StandardTemplateDefinition } from './definition.js';

/** Đọc và kiểm mọi định nghĩa một lần lúc nạp module: file hỏng thì API/worker không khởi động (fail fast). */
export function loadStandardDefinitions(dir: URL = DEFINITIONS_DIR): StandardTemplateDefinition[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => {
      const parsed = standardTemplateDefinitionSchema.safeParse(JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
      if (!parsed.success) throw new Error(`definitions/${f} không hợp lệ: ${parsed.error.message}`);
      if (`${parsed.data.key}.json` !== f) throw new Error(`definitions/${f}: key ${parsed.data.key} không khớp tên file`);
      return parsed.data;
    });
}

export const standardAdapters: TemplateAdapter[] = loadStandardDefinitions().map(createStandardAdapter);
