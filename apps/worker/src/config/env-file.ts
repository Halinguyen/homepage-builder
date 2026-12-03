import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

/**
 * Nạp `.env` ở thư mục gốc monorepo cho `dev`/`start` trên máy dev, giống `apps/api/src/config/load-dotenv.ts`.
 * Biến đã có trong môi trường KHÔNG bị ghi đè (env thật, `.env.test` qua `scripts/with-test-env.mjs`).
 * Không có file (production/K8s: env đến từ Secret/ConfigMap) thì không làm gì.
 * Dùng `node:util` thay vì dotenv để worker không cần thêm dependency lúc chạy.
 */
export function loadRootDotenv(file: string = fileURLToPath(new URL('../../../../.env', import.meta.url)), env: NodeJS.ProcessEnv = process.env): void {
  if (!existsSync(file)) return;
  for (const [k, v] of Object.entries(parseEnv(readFileSync(file, 'utf8')))) {
    if (env[k] === undefined) env[k] = v;
  }
}
