import { config } from 'dotenv';
import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createDb, type Db } from './client.js';
import { listen, notify } from './events.js';
import { Prisma } from './generated/client.js';
import { jobStore, retryDelayMs } from './jobs.js';

config({ path: resolve(import.meta.dirname, '../../../.env'), quiet: true });

describe('retryDelayMs', () => {
  it('backoff mũ 5s * 2^(lần-1)', () => {
    expect([1, 2, 3].map((a) => retryDelayMs(a))).toEqual([5000, 10000, 20000]);
    expect(retryDelayMs(3, 100)).toBe(400);
  });
});

// Test tích hợp: `pnpm --filter @wp/db test` chạy qua `scripts/with-test-env.mjs` (DB test từ `.env.test`, cần
// `pnpm test:infra:up` + `pnpm test:db:migrate`). Không có DATABASE_URL thì bỏ qua.
// Worker spec có thể chạy song song trên cùng DB và nhận mọi job đến hạn, nên job ở đây tạo với run_at ở tương lai
// và chỉ được "đến hạn" bên trong một transaction ngay trước khi nhận (worker không bao giờ thấy).
describe.skipIf(!process.env.DATABASE_URL)('jobStore (Postgres)', () => {
  let db: Db;
  const tag = `test-jobs-${Date.now()}`;
  const later = () => new Date(Date.now() + 3600_000);

  beforeAll(() => {
    db = createDb(process.env.DATABASE_URL!, { max: 4 });
  });
  afterAll(async () => {
    await db.job.deleteMany({ where: { correlationId: { startsWith: 'test-jobs-' } } });
    await db.project.deleteMany({ where: { name: { startsWith: tag } } });
    await db.template.deleteMany({ where: { name: { startsWith: tag } } });
    await db.repository.deleteMany({ where: { name: { startsWith: tag } } });
    await db.$disconnect();
  });

  const make = (opts: { maxAttempts?: number } = {}) =>
    jobStore.create(db, {
      type: 'analyze',
      correlationId: `${tag}-${Math.random().toString(36).slice(2)}`,
      requestedBy: 'user-1',
      payload: (b) => ({ ...b, projectId: crypto.randomUUID(), sourceCommitSha: 'a'.repeat(40) }),
      runAt: later(),
      ...opts,
    });

  /** Cho job đến hạn rồi nhận nó, trong cùng một transaction. */
  const claimNow = (id: string) =>
    db.$transaction(async (tx) => {
      await tx.job.updateMany({ where: { id, status: { in: ['QUEUED', 'RETRYING'] } }, data: { runAt: new Date(Date.now() - 1000) } });
      return jobStore.claimNext(tx, { ids: [id] });
    });

  const get = (id: string) => db.job.findUniqueOrThrow({ where: { id } });

  it('create ghi payload (có jobId) cùng lúc với bản ghi', async () => {
    const j = await make();
    expect(j).toMatchObject({ status: 'QUEUED', attempts: 0, maxAttempts: 3, lockedAt: null });
    expect(j.payload).toMatchObject({ jobId: j.id, correlationId: j.correlationId, requestedBy: 'user-1' });
  });

  it('claim: QUEUED -> RUNNING (attempts, locked_at, started_at) -> SUCCEEDED; setProgress làm mới lease', async () => {
    const j = await make();
    const claimed = await claimNow(j.id);
    expect(claimed).toMatchObject({ id: j.id, status: 'RUNNING', attempts: 1 });
    expect(claimed!.lockedAt).not.toBeNull();
    expect(claimed!.startedAt).not.toBeNull();
    expect(claimed!.payload).toEqual(j.payload);

    await db.job.update({ where: { id: j.id }, data: { lockedAt: new Date(Date.now() - 60_000) } });
    await jobStore.setProgress(db, j.id, 50.4);
    const mid = await get(j.id);
    expect(mid.progress).toBe(50);
    expect(Date.now() - mid.lockedAt!.getTime()).toBeLessThan(10_000);

    expect(await jobStore.markSucceeded(db, j.id)).toBe(true);
    const done = await get(j.id);
    expect(done).toMatchObject({ status: 'SUCCEEDED', progress: 100, attempts: 1, lockedAt: null });
    expect(done.finishedAt).not.toBeNull();
  });

  it('không nhận job chưa đến hạn hoặc không đúng loại', async () => {
    const j = await make();
    expect(await jobStore.claimNext(db, { ids: [j.id] })).toBeNull(); // run_at ở tương lai
    const wrongType = await db.$transaction(async (tx) => {
      await tx.job.update({ where: { id: j.id }, data: { runAt: new Date(Date.now() - 1000) } });
      const r = await jobStore.claimNext(tx, { ids: [j.id], types: ['clone', 'deploy'] });
      await tx.job.update({ where: { id: j.id }, data: { runAt: later() } });
      return r;
    });
    expect(wrongType).toBeNull();
    expect(await jobStore.claimNext(db, { types: [] })).toBeNull();
  });

  it('retry: RUNNING -> RETRYING (run_at lùi theo backoff, nhả lease) -> RUNNING -> FAILED, giữ startedAt lần đầu', async () => {
    const j = await make();
    const first = (await claimNow(j.id))!.startedAt;
    const before = Date.now();
    expect(await jobStore.markRetrying(db, j.id, 'E_TMP', 'lỗi tạm', retryDelayMs(1))).toBe(true);
    const r = await get(j.id);
    expect(r).toMatchObject({ status: 'RETRYING', errorCode: 'E_TMP', lockedAt: null });
    expect(r.runAt.getTime()).toBeGreaterThanOrEqual(before + 5000 - 50);
    expect(await jobStore.claimNext(db, { ids: [j.id] })).toBeNull(); // chưa hết backoff

    const again = await claimNow(j.id);
    expect(again).toMatchObject({ status: 'RUNNING', attempts: 2, errorCode: null });
    expect(again!.startedAt).toEqual(first);
    expect(await jobStore.markFailed(db, j.id, 'E_FATAL', 'hết lượt')).toBe(true);
    expect(await get(j.id)).toMatchObject({ status: 'FAILED', errorCode: 'E_FATAL', lockedAt: null });
  });

  it('không ghi đè trạng thái cuối và không cho chuyển sai', async () => {
    const j = await make();
    await claimNow(j.id);
    await jobStore.markSucceeded(db, j.id);
    expect(await jobStore.markFailed(db, j.id, 'X', 'x')).toBe(false);
    expect(await jobStore.markRetrying(db, j.id, 'X', 'x', 0)).toBe(false);
    expect(await claimNow(j.id)).toBeNull();
    expect((await get(j.id)).status).toBe('SUCCEEDED');
  });

  it('chỉ huỷ được job QUEUED/RETRYING', async () => {
    const queued = await make();
    expect(await jobStore.cancel(db, queued.id)).toBe(true);
    expect(await claimNow(queued.id)).toBeNull();

    const running = await make();
    await claimNow(running.id);
    expect(await jobStore.cancel(db, running.id)).toBe(false);
    await jobStore.markRetrying(db, running.id, 'E', 'e', 60_000);
    expect(await jobStore.cancel(db, running.id)).toBe(true);
  });

  it('hai worker cùng nhận một job: chỉ một thắng', async () => {
    const j = await make();
    const results = await Promise.all([claimNow(j.id), claimNow(j.id)]);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect((await get(j.id)).attempts).toBe(1);
  });

  it('thu hồi lease: RUNNING quá hạn -> RETRYING nếu còn lượt, FAILED LEASE_EXPIRED nếu hết', async () => {
    const retry = await make({ maxAttempts: 3 });
    const exhausted = await make({ maxAttempts: 1 });
    await claimNow(retry.id);
    await claimNow(exhausted.id);
    const fresh = await make();
    await claimNow(fresh.id); // lease còn hạn: không đụng tới

    const [a, b, c, counts] = await db.$transaction(async (tx) => {
      await tx.job.updateMany({ where: { id: { in: [retry.id, exhausted.id] } }, data: { lockedAt: new Date(Date.now() - 2 * 3600_000) } });
      const n = await jobStore.recoverStale(tx, 3600);
      const rows = await Promise.all([retry.id, exhausted.id, fresh.id].map((id) => tx.job.findUniqueOrThrow({ where: { id } })));
      // đẩy run_at ra xa trước khi commit để worker chạy song song không nhận job RETRYING này
      await tx.job.update({ where: { id: retry.id }, data: { runAt: later() } });
      return [...rows, n] as const;
    });
    expect(a).toMatchObject({ status: 'RETRYING', errorCode: 'LEASE_EXPIRED', lockedAt: null });
    expect(b).toMatchObject({ status: 'FAILED', errorCode: 'LEASE_EXPIRED', lockedAt: null });
    expect(b.finishedAt).not.toBeNull();
    expect(c.status).toBe('RUNNING');
    expect(counts.retried).toBeGreaterThanOrEqual(1);
    expect(counts.failed).toBeGreaterThanOrEqual(1);
  });

  it('unique index một phần: một project chỉ một job clone đang chờ/chạy', async () => {
    const repo = await db.repository.create({ data: { name: `${tag}-repo`, provider: 'github', remoteUrl: 'https://github.com/x/y.git' } });
    const tpl = await db.template.create({ data: { repositoryId: repo.id, name: `${tag}-tpl`, adapterKey: 'example-template' } });
    const p = await db.project.create({ data: { name: `${tag}-p`, templateId: tpl.id, createdBy: 'user-1' } });
    const clone = () =>
      jobStore.create(db, { projectId: p.id, type: 'clone', correlationId: `${tag}-clone`, requestedBy: 'user-1', payload: (b) => ({ ...b, projectId: p.id }), runAt: later() });

    const first = await clone();
    const err = await clone().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(Prisma.PrismaClientKnownRequestError);
    expect((err as Prisma.PrismaClientKnownRequestError).code).toBe('P2002');
    // job cũ đã kết thúc (huỷ) thì tạo lại được
    await jobStore.cancel(db, first.id);
    await expect(clone()).resolves.toMatchObject({ status: 'QUEUED' });
  });

  it('CHECK constraint chặn trạng thái ngoài enum', async () => {
    const j = await make();
    await expect(db.job.update({ where: { id: j.id }, data: { status: 'DONE' } })).rejects.toThrow();
  });
});

describe.skipIf(!process.env.DATABASE_URL)('notify/listen (Postgres)', () => {
  it('nhận được thông báo; payload quá lớn thì không gửi', async () => {
    const db = createDb(process.env.DATABASE_URL!, { max: 1 });
    const channel = `wp_test_${Date.now()}`;
    const got: string[] = [];
    const close = await listen(process.env.DATABASE_URL!, channel, (p) => got.push(p));
    try {
      expect(await notify(db, channel, JSON.stringify({ a: 1 }))).toEqual({ sent: true });
      expect(await notify(db, channel, 'x'.repeat(8000))).toMatchObject({ sent: false });
      const end = Date.now() + 5000;
      while (got.length === 0 && Date.now() < end) await new Promise((r) => setTimeout(r, 50));
      expect(got).toEqual(['{"a":1}']);
    } finally {
      await close();
      await db.$disconnect();
    }
    await expect(listen(process.env.DATABASE_URL!, 'Sai-Kenh', () => undefined)).rejects.toThrow();
  });
});
