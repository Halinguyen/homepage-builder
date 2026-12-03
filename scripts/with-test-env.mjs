#!/usr/bin/env node
// Chạy một lệnh với biến môi trường từ `.env.test` (gốc monorepo), GHI ĐÈ biến cùng tên đang có.
// Code dự án nạp `.env` không override (dotenv / loadRootDotenv), nên biến đặt ở đây thắng `.env` dev
// -> lệnh con dùng DB test và thư mục S3 test. Ví dụ: node scripts/with-test-env.mjs pnpm --filter @wp/db migrate
// Dùng cho: test:e2e, test:db:*, và script `test` của @wp/db, @wp/worker (để `pnpm test` không đụng DB dev).
// Thiếu `.env.test`: trên CI (biến `CI` có giá trị) thì chạy với env sẵn có; trên máy dev thì dừng và hướng dẫn.
// Cần Node >= 20.12 (util.parseEnv).
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const file = resolve(root, '.env.test');
if (existsSync(file)) {
  Object.assign(process.env, parseEnv(readFileSync(file, 'utf8')));
} else if (process.env.CI) {
  console.warn('[with-test-env] Không có .env.test, CI: dùng biến môi trường sẵn có.');
} else {
  console.error(
    [
      `[with-test-env] Thiếu ${file}.`,
      'Tạo từ mẫu (giá trị test mặc định, không phải bí mật):',
      '  cp .env.test.example .env.test        (PowerShell: Copy-Item .env.test.example .env.test)',
      'Rồi bật DB test và chạy migration:',
      '  pnpm test:infra:up && pnpm test:db:migrate',
    ].join('\n'),
  );
  process.exit(1);
}

const [cmd, ...args] = process.argv.slice(2);
if (!cmd) {
  console.error('Cách dùng: node scripts/with-test-env.mjs <lệnh> [tham số...]');
  process.exit(1);
}
const child = spawn(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
child.on('exit', (code, signal) => process.exit(signal ? 1 : (code ?? 1)));
