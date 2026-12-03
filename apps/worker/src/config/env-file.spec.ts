import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { loadRootDotenv } from './env-file.js';

describe('loadRootDotenv', () => {
  const dir = mkdtempSync(join(tmpdir(), 'wp-worker-env-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('nạp biến còn thiếu, không ghi đè biến đã có trong môi trường', () => {
    const file = join(dir, '.env');
    writeFileSync(file, 'DATABASE_URL=postgresql://from-file\nJOB_POLL_MS=500\n# comment\nQUOTED="a b"\n');
    const env: NodeJS.ProcessEnv = { DATABASE_URL: 'postgresql://from-env' };
    loadRootDotenv(file, env);
    expect(env).toEqual({ DATABASE_URL: 'postgresql://from-env', JOB_POLL_MS: '500', QUOTED: 'a b' });
  });

  it('không có file (production/K8s) thì không làm gì', () => {
    const env: NodeJS.ProcessEnv = { A: '1' };
    loadRootDotenv(join(dir, 'khong-co.env'), env);
    expect(env).toEqual({ A: '1' });
  });

  it('đường dẫn mặc định là .env ở gốc monorepo', () => {
    const root = fileURLToPath(new URL('../../../../', import.meta.url));
    // gốc monorepo có pnpm-workspace.yaml: xác nhận 4 cấp từ apps/worker/src/config là đúng gốc
    expect(existsSync(join(root, 'pnpm-workspace.yaml'))).toBe(true);
  });
});
