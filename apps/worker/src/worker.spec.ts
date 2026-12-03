import { Test } from '@nestjs/testing';
import { NonRetryableJobError, projectAnalysisSchema, type JobPayloads } from '@wp/contracts';
import { createDb, jobStore, type Db } from '@wp/db';
import { OBJECT_STORAGE, type ObjectStorage } from '@wp/storage';
import { config } from 'dotenv';
import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { GIT_PROVIDER, type GitProvider } from './infrastructure/git/git-provider.js';
import { WorkerModule } from './worker.module.js';

config({ path: resolve(import.meta.dirname, '../../../.env'), quiet: true });

// Test tích hợp: chạy bằng `pnpm --filter @wp/worker test` (bọc `scripts/with-test-env.mjs`: DB test từ `.env.test`,
// cần `pnpm test:infra:up` + `pnpm test:db:migrate`). Hàng đợi là bảng `jobs`:
// không được có worker khác chạy trên cùng DB lúc test (nó sẽ nhận job của test).
const READY = Boolean(process.env.DATABASE_URL);

/** Git giả: kịch bản do test điều khiển. */
class FakeGit implements GitProvider {
  calls = 0;
  failTimes = 0;
  missing = false;
  async resolveRef(): Promise<string> {
    this.calls++;
    if (this.missing) throw new NonRetryableJobError('GIT_REF_NOT_FOUND', 'không có ref');
    if (this.calls <= this.failTimes) throw new Error('mạng chập chờn');
    return 'a'.repeat(40);
  }
}

const waitFor = async <T>(fn: () => Promise<T | undefined | false>, ms = 15000): Promise<T> => {
  const end = Date.now() + ms;
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() > end) throw new Error('hết thời gian chờ');
    await new Promise((r) => setTimeout(r, 100));
  }
};

describe.skipIf(!READY)('worker (Postgres)', () => {
  const git = new FakeGit();
  let db: Db;
  let close: () => Promise<void>;
  let storage: ObjectStorage;
  const tag = `t${Date.now()}`;
  let templateId: string;

  beforeAll(async () => {
    process.env.WORKER_CONCURRENCY = '2';
    process.env.AI_IMAGE_PROVIDER = 'noop'; // không bao giờ gọi Gemini trong test (`.env` dev có thể có AI_IMAGE_KEY)
    process.env.JOB_POLL_MS = '100';
    process.env.JOB_BACKOFF_MS = '100';
    process.env.PREVIEW_DEFAULT_TTL_SECONDS = '1';
    process.env.CLEANUP_SWEEP_SECONDS = '5';
    process.env.TEMPLATE_SOURCE_ROOT = resolve(import.meta.dirname, '../../../templates');
    db = createDb(process.env.DATABASE_URL!, { max: 3 });

    const mod = await Test.createTestingModule({ imports: [WorkerModule] }).overrideProvider(GIT_PROVIDER).useValue(git).compile();
    const app = await mod.init();
    close = () => app.close();
    storage = app.get<ObjectStorage>(OBJECT_STORAGE);

    const repo = await db.repository.create({ data: { name: `${tag}-repo`, provider: 'github', remoteUrl: 'https://github.com/x/y.git' } });
    const tpl = await db.template.create({ data: { repositoryId: repo.id, name: `${tag}-tpl`, adapterKey: 'example-template' } });
    templateId = tpl.id;
  }, 60000); // dựng WorkerModule (Prisma, S3) có thể >10s khi máy bận

  afterAll(async () => {
    await close?.();
    await db.project.deleteMany({ where: { name: { startsWith: tag } } });
    await db.template.deleteMany({ where: { name: `${tag}-t030` } });
    await db.template.deleteMany({ where: { name: { startsWith: tag } } });
    await db.repository.deleteMany({ where: { name: { startsWith: tag } } });
    await db.job.deleteMany({ where: { correlationId: { startsWith: tag } } });
    await db.$disconnect();
  });

  const newProject = (suffix: string) => db.project.create({ data: { name: `${tag}-${suffix}`, templateId, createdBy: 'user-1', status: 'CLONING' } });

  /** Preview/deployment có FK tới (project_id, version) của manifest: tạo manifest version 1. */
  const withManifest = (projectId: string) => db.projectManifest.create({ data: { projectId, version: 1, schemaVersion: 1, manifest: {}, createdBy: 'user-1' } });

  async function enqueue<T extends 'clone' | 'preview' | 'deploy'>(type: T, projectId: string, extra: (b: { jobId: string; correlationId: string; requestedBy: string }) => JobPayloads[T], opts: { maxAttempts?: number } = {}) {
    const correlationId = `${tag}-${Math.random().toString(36).slice(2, 8)}`;
    const job = await jobStore.create(db, { projectId, type, correlationId, requestedBy: 'user-1', payload: extra, ...opts });
    return job.id;
  }

  it('clone -> pin SHA -> analyze -> project READY, mọi job SUCCEEDED', async () => {
    git.calls = 0;
    git.failTimes = 0;
    git.missing = false;
    const p = await newProject('ok');
    const jobId = await enqueue('clone', p.id, (b) => ({ ...b, projectId: p.id }));

    const done = await waitFor(async () => {
      const x = await db.project.findUnique({ where: { id: p.id } });
      return x?.status === 'READY' ? x : false;
    });
    expect(done.sourceCommitSha).toBe('a'.repeat(40));
    // example-template không có thư mục public/ -> phân tích được nhưng không có slot
    const analysis = projectAnalysisSchema.parse(done.analysis);
    expect(analysis.status).toBe('analyzed');
    expect(analysis.assetMap?.slots).toEqual([]);

    const jobs = await db.job.findMany({ where: { projectId: p.id } });
    expect(jobs.map((j) => j.jobType).sort()).toEqual(['analyze', 'clone']);
    await waitFor(async () => (await db.job.count({ where: { projectId: p.id, status: 'SUCCEEDED' } })) === 2);
    expect((await db.job.findUniqueOrThrow({ where: { id: jobId } })).progress).toBe(100);
    // analyze kế thừa correlationId của clone (nối trace)
    expect(new Set(jobs.map((j) => j.correlationId)).size).toBe(1);
  });

  it('analyze template thật (t030): nhận diện slot theo section, sao ảnh gốc lên object storage', async () => {
    git.calls = 0;
    git.failTimes = 0;
    git.missing = false;
    const repo = await db.repository.findFirstOrThrow({ where: { name: `${tag}-repo` } });
    const tpl = await db.template.create({ data: { repositoryId: repo.id, name: `${tag}-t030`, adapterKey: 't030-giang-ho-ky-ngo' } });
    const p = await db.project.create({ data: { name: `${tag}-t030`, templateId: tpl.id, createdBy: 'user-1', status: 'CLONING' } });
    await enqueue('clone', p.id, (b) => ({ ...b, projectId: p.id }));

    const done = await waitFor(async () => {
      const x = await db.project.findUnique({ where: { id: p.id } });
      return x?.status === 'READY' ? x : false;
    }, 60000);
    const analysis = projectAnalysisSchema.parse(done.analysis);
    expect(analysis.status).toBe('analyzed');
    const map = analysis.assetMap!;
    expect(map.slots.length).toBeGreaterThan(100);
    expect(map.sections.filter((s) => s.page === 'home').map((s) => s.name)).toEqual(['hero', 'announcement', 'characters', 'features', 'ranking']);
    const art = map.slots.find((s) => s.key === 'home.characters.character-01.art.mb')!;
    expect(art).toMatchObject({ bucket: 'section', section: 'characters', group: 'character-01', variant: 'mb', aiGeneratable: true });
    // Detector 0.4.0: mọi slot có tên hiển thị, cặp PC/MB chung số
    expect(map.slots.every((s) => !!s.name)).toBe(true);
    expect(art.name).toBe('characters 03 - NV1 Ảnh lớn (MB)');
    expect(map.slots.find((s) => s.key === 'home.characters.character-01.art')!.name).toBe('characters 03 - NV1 Ảnh lớn');
    expect(art.originalObjectKey).toBe(`templates/${tpl.id}/${'a'.repeat(40)}/${art.file}`);
    expect((await storage.head(art.originalObjectKey!))?.sizeBytes).toBe(art.bytes);
  }, 90000);

  it('lỗi tạm thời: RETRYING rồi thành công ở lần thử sau', async () => {
    git.calls = 0;
    git.failTimes = 2;
    git.missing = false;
    const p = await newProject('retry');
    const jobId = await enqueue('clone', p.id, (b) => ({ ...b, projectId: p.id }), { maxAttempts: 4 });

    const job = await waitFor(async () => {
      const j = await db.job.findUniqueOrThrow({ where: { id: jobId } });
      return j.status === 'SUCCEEDED' ? j : false;
    });
    expect(job.attempts).toBe(3);
    expect(git.calls).toBe(3);
  });

  it('lỗi không retry được (ref không tồn tại): FAILED ngay, project FAILED', async () => {
    git.calls = 0;
    git.failTimes = 0;
    git.missing = true;
    const p = await newProject('missing');
    const jobId = await enqueue('clone', p.id, (b) => ({ ...b, projectId: p.id }), { maxAttempts: 5 });

    const job = await waitFor(async () => {
      const j = await db.job.findUniqueOrThrow({ where: { id: jobId } });
      return j.status === 'FAILED' ? j : false;
    });
    expect(job.errorCode).toBe('GIT_REF_NOT_FOUND');
    expect(git.calls).toBe(1); // không retry
    expect((await db.project.findUniqueOrThrow({ where: { id: p.id } })).status).toBe('FAILED');
  });

  it('hết lượt retry: FAILED, project FAILED', async () => {
    git.calls = 0;
    git.failTimes = 99;
    git.missing = false;
    const p = await newProject('exhaust');
    const jobId = await enqueue('clone', p.id, (b) => ({ ...b, projectId: p.id }), { maxAttempts: 2 });
    const job = await waitFor(async () => {
      const j = await db.job.findUniqueOrThrow({ where: { id: jobId } });
      return j.status === 'FAILED' ? j : false;
    });
    expect(job.attempts).toBe(2);
    expect((await db.project.findUniqueOrThrow({ where: { id: p.id } })).status).toBe('FAILED');
  });

  it('job đã huỷ khi còn QUEUED thì worker bỏ qua, không chạy', async () => {
    git.calls = 0;
    git.failTimes = 0;
    git.missing = false;
    const p = await newProject('cancel');
    const correlationId = `${tag}-cancel`;
    // Tạo và huỷ trong cùng transaction: worker không kịp thấy job QUEUED.
    const job = await db.$transaction(async (tx) => {
      const j = await jobStore.create(tx, { projectId: p.id, type: 'clone', correlationId, requestedBy: 'user-1', payload: (b) => ({ ...b, projectId: p.id }) });
      await jobStore.cancel(tx, j.id);
      return j;
    });
    await new Promise((r) => setTimeout(r, 1000));
    expect(git.calls).toBe(0);
    expect((await db.job.findUniqueOrThrow({ where: { id: job.id } })).status).toBe('CANCELED');
  });

  it('payload sai schema: FAILED INVALID_PAYLOAD, không retry, không làm hỏng worker', async () => {
    const before = git.calls;
    const p = await newProject('bad-payload');
    const job = await jobStore.create(db, { projectId: p.id, type: 'clone', correlationId: `${tag}-bad`, requestedBy: 'user-1', payload: () => ({ rac: true }) as unknown as JobPayloads['clone'] });
    const failed = await waitFor(async () => {
      const j = await db.job.findUniqueOrThrow({ where: { id: job.id } });
      return j.status === 'FAILED' ? j : false;
    });
    expect(failed).toMatchObject({ errorCode: 'INVALID_PAYLOAD', attempts: 1 });
    expect(git.calls).toBe(before);
  });

  it('job mất lease (worker chết khi đang chạy) được thu hồi và chạy lại tới SUCCEEDED', async () => {
    git.calls = 0;
    git.failTimes = 0;
    git.missing = false;
    const p = await newProject('lease');
    // Mô phỏng: job đã bị một worker khác nhận (RUNNING) rồi worker đó chết, heartbeat cũ 2 giờ.
    const job = await db.$transaction(async (tx) => {
      const j = await jobStore.create(tx, { projectId: p.id, type: 'clone', correlationId: `${tag}-lease`, requestedBy: 'user-1', payload: (b) => ({ ...b, projectId: p.id }) });
      return tx.job.update({ where: { id: j.id }, data: { status: 'RUNNING', attempts: 1, startedAt: new Date(), lockedAt: new Date(Date.now() - 2 * 3600_000) } });
    });
    await jobStore.recoverStale(db, 900); // giống tác vụ định kỳ của JobPoller
    const done = await waitFor(async () => {
      const j = await db.job.findUniqueOrThrow({ where: { id: job.id } });
      return j.status === 'SUCCEEDED' ? j : false;
    });
    expect(done.attempts).toBe(2);
    expect(git.calls).toBe(1);
  });

  it('preview: QUEUED -> READY có URL riêng + TTL, rồi sweep chuyển EXPIRED', async () => {
    const p = await newProject('preview');
    await db.project.update({ where: { id: p.id }, data: { status: 'READY', sourceCommitSha: 'b'.repeat(40) } });
    await withManifest(p.id);
    const s = await db.previewSession.create({ data: { projectId: p.id, manifestVersion: 1 } });
    await enqueue('preview', p.id, (b) => ({ ...b, projectId: p.id, manifestVersion: 1, sourceCommitSha: 'b'.repeat(40), previewSessionId: s.id }));

    const ready = await waitFor(async () => {
      const x = await db.previewSession.findUniqueOrThrow({ where: { id: s.id } });
      return x.status === 'READY' ? x : false;
    });
    expect(ready.previewUrl).toBe(`http://p-${s.id}.preview.localhost`);
    expect(ready.expiresAt).not.toBeNull();
    expect(ready.runtimeId).toBe(`noop-${s.id}`);

    // TTL = 1s, sweep mỗi 5s
    await waitFor(async () => (await db.previewSession.findUniqueOrThrow({ where: { id: s.id } })).status === 'EXPIRED', 20000);
  }, 30000);

  it('preview đã bị dừng khi còn queued: worker không bật lại', async () => {
    const p = await newProject('preview-stop');
    await db.project.update({ where: { id: p.id }, data: { status: 'READY', sourceCommitSha: 'c'.repeat(40) } });
    await withManifest(p.id);
    const s = await db.previewSession.create({ data: { projectId: p.id, manifestVersion: 1, status: 'STOPPED' } });
    const jobId = await enqueue('preview', p.id, (b) => ({ ...b, projectId: p.id, manifestVersion: 1, sourceCommitSha: 'c'.repeat(40), previewSessionId: s.id }));
    await waitFor(async () => (await db.job.findUniqueOrThrow({ where: { id: jobId } })).status === 'SUCCEEDED');
    expect((await db.previewSession.findUniqueOrThrow({ where: { id: s.id } })).status).toBe('STOPPED');
  });

  it('deploy mới: build -> release -> SUCCEEDED có artifactRef; rollback dùng lại artifact, không build', async () => {
    const p = await newProject('deploy');
    await db.project.update({ where: { id: p.id }, data: { status: 'READY', sourceCommitSha: 'd'.repeat(40) } });
    await withManifest(p.id);
    const d1 = await db.deployment.create({ data: { projectId: p.id, manifestVersion: 1, sourceCommitSha: 'd'.repeat(40) } });
    await enqueue('deploy', p.id, (b) => ({ ...b, projectId: p.id, manifestVersion: 1, sourceCommitSha: 'd'.repeat(40), deploymentId: d1.id }));
    const first = await waitFor(async () => {
      const x = await db.deployment.findUniqueOrThrow({ where: { id: d1.id } });
      return x.status === 'SUCCEEDED' ? x : false;
    });
    expect(first.artifactRef).toMatch(/^noop:/);
    expect(first.finishedAt).not.toBeNull();

    const d2 = await db.deployment.create({ data: { projectId: p.id, manifestVersion: 1, sourceCommitSha: 'd'.repeat(40), artifactRef: 'noop:da-biet-tot' } });
    await enqueue('deploy', p.id, (b) => ({ ...b, projectId: p.id, manifestVersion: 1, sourceCommitSha: 'd'.repeat(40), deploymentId: d2.id }));
    const rolled = await waitFor(async () => {
      const x = await db.deployment.findUniqueOrThrow({ where: { id: d2.id } });
      return x.status === 'SUCCEEDED' ? x : false;
    });
    expect(rolled.artifactRef).toBe('noop:da-biet-tot');
  });
});
