import { readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDefinition } from './build-definition.js';
import { DEFINITIONS_DIR } from './definition.js';

/**
 * Sinh `definitions/<key>.json` cho mọi `templates/t0xx-*`. Chạy: `pnpm --filter @wp/standard-template-adapter generate`
 * (cần build trước). Kết quả được commit; người duyệt xem diff như code.
 */
const root = resolve(process.argv[2] ?? '../../templates');
const only = process.argv.slice(3);
const dirs = (await readdir(root, { withFileTypes: true })).filter((d) => d.isDirectory() && /^t\d{3}-/.test(d.name)).map((d) => d.name);
const out = fileURLToPath(DEFINITIONS_DIR);
for (const name of dirs.filter((d) => only.length === 0 || only.includes(d))) {
  const def = await buildDefinition(join(root, name));
  await writeFile(join(out, `${def.key}.json`), JSON.stringify(def, null, 2) + '\n');
  console.log(`${def.key}: ${Object.keys(def.slots).length} slot, ${def.themeTokens.length} token`);
}
