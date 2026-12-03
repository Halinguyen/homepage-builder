// Đăng ký các template `templates/t0xx-*` vào DB dev để hiện trong lưới chọn template.
// Chạy lặp lại được (upsert theo repository + adapterKey). Chỉ dùng cho môi trường dev:
//   node --env-file=.env scripts/seed-templates.mjs
// Tên hiển thị lấy từ dòng đầu README của template ("# T030 — Giang Hồ Kỳ Ngộ (…)").
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDb } from '../packages/db/dist/index.js';

if (process.env.NODE_ENV === 'production') throw new Error('Script seed chỉ dành cho dev');
if (!process.env.DATABASE_URL) throw new Error('Thiếu DATABASE_URL (chạy với --env-file=.env)');

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const templatesDir = join(root, 'templates');
const REPO_NAME = 'Clone Studio templates (local)';

const displayName = (dir) => {
  const readme = join(templatesDir, dir, 'README.md');
  const first = existsSync(readme) ? readFileSync(readme, 'utf8').split(/\r?\n/, 1)[0] : '';
  const m = /^#\s*T\d+\s*[—–-]\s*(.+?)(?:\s*\(.*\))?\s*$/.exec(first);
  return m?.[1] ?? dir;
};

const db = createDb(process.env.DATABASE_URL);
try {
  const repo =
    (await db.repository.findFirst({ where: { name: REPO_NAME } })) ??
    (await db.repository.create({
      data: { name: REPO_NAME, provider: 'generic', remoteUrl: 'https://example.invalid/clone-studio/templates.git', defaultBranch: 'main' },
    }));

  const dirs = readdirSync(templatesDir).filter((d) => /^t\d{3}-/.test(d));
  for (const dir of dirs) {
    const name = displayName(dir);
    const row = await db.template.upsert({
      where: { repositoryId_adapterKey: { repositoryId: repo.id, adapterKey: dir } },
      update: { name },
      create: { repositoryId: repo.id, adapterKey: dir, name },
    });
    console.log(`${row.adapterKey} | ${row.name} | ${row.status}`);
  }
  console.log(`${dirs.length} template trong repository "${REPO_NAME}"`);
} finally {
  await db.$disconnect();
}
