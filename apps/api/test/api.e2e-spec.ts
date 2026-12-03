import { Test, type TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { ALL_ACTIONS, Actions, ErrorCodes, projectSlotsResponseSchema, type AssetMap, type AssetMapSlot } from '@wp/contracts';
import { createDb, jobStore, type Db } from '@wp/db';
import { OBJECT_STORAGE, type ObjectStorage } from '@wp/storage';
import { config } from 'dotenv';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startFakeIam } from './fake-iam.js';
import { HUB_CLIENT, type FakeHubClient } from '../src/modules/hub/hub.client.js';

config({ path: resolve(import.meta.dirname, '../../../.env'), quiet: true });

// E2E: cần Postgres test + S3 thật (`pnpm test:infra:up` + `pnpm test:db:migrate`, chạy bằng `pnpm test:e2e`). IAM được giả lập.
// Không chạy worker: job nằm QUEUED trong bảng `jobs` (hàng đợi Postgres); test tự mô phỏng kết quả của worker.
const READY = Boolean(process.env.DATABASE_URL && process.env.OBJECT_STORAGE_ENDPOINT);
const WEB = 'http://web.test';
const tag = `e2e${Date.now()}`;
const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d, 0x49, 0x48, 0x44, 0x52]);

describe.skipIf(!READY)('API e2e', () => {
  let app: INestApplication;
  let iam: Awaited<ReturnType<typeof startFakeIam>>;
  let db: Db;
  let cookie: string;
  const http = () => request(app.getHttpServer());
  const authed = (m: 'get' | 'post' | 'put' | 'patch' | 'delete', path: string) => {
    const r = http()[m](path).set('Cookie', cookie);
    return m === 'get' ? r : r.set('Origin', WEB);
  };

  beforeAll(async () => {
    iam = await startFakeIam();
    iam.state.allowed = new Set<string>(ALL_ACTIONS);
    Object.assign(process.env, {
      IAM_ISSUER: iam.state.base,
      IAM_CLIENT_ID: 'website-platform',
      IAM_CLIENT_SECRET: 'secret',
      IAM_REDIRECT_URI: 'http://api.test/auth/callback',
      WEB_URL: WEB,
      CORS_ORIGINS: WEB,
      COOKIE_SECURE: 'false',
      AUTH_CACHE_TTL_SECONDS: '0',
      LOG_LEVEL: 'silent',
      // Hub giả (danh sách game) + Hub CMS trỏ vào cổng đóng: test không gọi mạng thật.
      VPLAY_HUB_MODE: 'fake',
      VPLAY_HUB_FAKE_GAMES: '35:Game e2e',
      VPLAY_HUB_CMS_URL: 'http://127.0.0.1:9',
      VPLAY_HUB_CMS_TIMEOUT_MS: '2000',
      // Sinh ảnh AI: hạn mức nhỏ để thử 429; worker chạy trong test luôn dùng driver noop (không gọi Gemini).
      AI_IMAGE_QUOTA_USER_PER_DAY: '6',
      AI_IMAGE_QUOTA_PROJECT_PER_DAY: '100',
      AI_IMAGE_PROVIDER: 'noop',
    });
    db = createDb(process.env.DATABASE_URL!, { max: 3 });

    const { AppModule } = await import('../src/app.module.js');
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = mod.createNestApplication();
    await app.init();

    // đăng nhập qua luồng OIDC thật của API (IAM giả)
    const start = await http().get('/auth/login').query({ return_to: '/' }).expect(302);
    const authz = new URL(start.headers.location as string);
    iam.state.nonce = authz.searchParams.get('nonce')!;
    iam.state.challenge = authz.searchParams.get('code_challenge')!;
    const loginCookie = (start.headers['set-cookie'] as unknown as string[]).map((c) => c.split(';')[0]).join('; ');
    const cb = await http().get('/auth/callback').query({ code: 'good-code', state: authz.searchParams.get('state')! }).set('Cookie', loginCookie).expect(302);
    cookie = (cb.headers['set-cookie'] as unknown as string[]).find((c) => c.startsWith('cs_session='))!.split(';')[0]!;
  });

  afterAll(async () => {
    await db.project.deleteMany({ where: { name: { startsWith: tag } } });
    await db.template.deleteMany({ where: { name: { startsWith: tag } } });
    await db.repository.deleteMany({ where: { name: { startsWith: tag } } });
    await db.auditLog.deleteMany({ where: { actorId: '0193aaaa-0000-7000-8000-000000000001', action: { startsWith: 'repository.' } } });
    await db.$disconnect();
    await app?.close();
    await iam?.close();
  });

  describe('hạ tầng và bảo mật cơ bản', () => {
    it('healthz và readyz (DB, storage) công khai', async () => {
      await http().get('/healthz').expect(200);
      const r = await http().get('/readyz').expect(200);
      expect(r.body.checks).toEqual({ database: 'ok', storage: 'ok' });
    });

    it('chưa đăng nhập -> 401 dạng lỗi chuẩn kèm requestId', async () => {
      const r = await http().get('/api/v1/projects').expect(401);
      expect(r.body.error).toMatchObject({ code: 'UNAUTHENTICATED' });
      expect(r.body.error.requestId).toBeTruthy();
      expect(r.headers['x-request-id']).toBe(r.body.error.requestId);
    });

    it('profile trả quyền dựng từ IAM', async () => {
      const r = await authed('get', '/auth/profile').expect(200);
      expect(r.body.permissions.find((p: { code: string }) => p.code === 'project').actions).toMatchObject({ view: true, deploy: true });
    });

    it('POST từ origin lạ -> 403', async () => {
      await http().post('/api/v1/repositories').set('Cookie', cookie).set('Origin', 'http://evil.test').send({}).expect(403);
    });

    it('body sai schema -> 400 VALIDATION_FAILED kèm issues', async () => {
      const r = await authed('post', '/api/v1/repositories').send({ name: '', provider: 'github', remoteUrl: 'http://khong-https' }).expect(400);
      expect(r.body.error.code).toBe('VALIDATION_FAILED');
      expect(r.body.error.details.issues.length).toBeGreaterThan(0);
    });

    it('id không phải UUID -> 400, không rò lỗi hệ thống', async () => {
      const r = await authed('get', '/api/v1/projects/khong-phai-uuid').expect(400);
      expect(JSON.stringify(r.body)).not.toMatch(/prisma|stack|node_modules/i);
    });

    it('thiếu quyền -> 403; thu hồi quyền có hiệu lực ngay (không cache)', async () => {
      iam.state.allowed = new Set([Actions.ProjectView, Actions.RepositoryView]);
      await authed('post', '/api/v1/repositories').send({ name: `${tag}-x`, provider: 'github', remoteUrl: 'https://github.com/x/y.git' }).expect(403);
      await authed('get', '/api/v1/projects').expect(200);
      iam.state.allowed = new Set<string>();
      await authed('get', '/api/v1/projects').expect(403);
      iam.state.allowed = new Set<string>(ALL_ACTIONS);
    });

    it('IAM sập -> 503, không phải 403', async () => {
      iam.state.down = true;
      const r = await authed('get', '/api/v1/projects').expect(503);
      expect(r.body.error.code).toBe('UNAVAILABLE');
      iam.state.down = false;
    });

    it('phiên lưu trong Postgres dạng băm, còn dùng được sau khi API khởi động lại', async () => {
      const raw = decodeURIComponent(cookie.slice('cs_session='.length));
      const { hashId } = await import('../src/modules/auth/session.store.js');
      expect(await db.authSession.count({ where: { idHash: hashId(raw) } })).toBe(1);
      expect(await db.authSession.count({ where: { idHash: raw } })).toBe(0);

      // App mới cùng DB = API vừa khởi động lại: phiên cũ vẫn hợp lệ.
      const { AppModule } = await import('../src/app.module.js');
      const mod2 = await Test.createTestingModule({ imports: [AppModule] }).compile();
      const app2 = mod2.createNestApplication();
      await app2.init();
      try {
        await request(app2.getHttpServer()).get('/auth/profile').set('Cookie', cookie).expect(200);
      } finally {
        await app2.close();
      }
    });
  });

  describe('luồng nghiệp vụ', () => {
    let projectId: string;
    let templateId: string;

    it('repository -> template -> project', async () => {
      const repo = await authed('post', '/api/v1/repositories').send({ name: `${tag}-repo`, provider: 'github', remoteUrl: 'https://github.com/x/y.git' }).expect(201);
      expect(JSON.stringify(repo.body)).not.toContain('credential');

      await authed('post', '/api/v1/templates').send({ repositoryId: repo.body.id, name: `${tag}-tpl`, adapterKey: 'khong-co' }).expect(400);
      const tpl = await authed('post', '/api/v1/templates').send({ repositoryId: repo.body.id, name: `${tag}-tpl`, adapterKey: 'example-template' }).expect(201);
      templateId = tpl.body.id;
      expect(tpl.body.adapterVersion).toBe('0.1.0'); // lấy từ adapter thật, không tin client

      const p = await authed('post', '/api/v1/projects').send({ name: `${tag}-proj`, templateId }).expect(201);
      projectId = p.body.id;
      expect(p.body).toMatchObject({ status: 'DRAFT', sourceCommitSha: null, createdBy: '0193aaaa-0000-7000-8000-000000000001' });

      const list = await authed('get', '/api/v1/projects?limit=1').expect(200);
      expect(list.body.items).toHaveLength(1);
      expect(list.body).toHaveProperty('nextCursor');
    });

    it('game Hub: danh sách theo người dùng, tạo/sửa project chỉ với game được phép, Hub sập thì 503 không lưu', async () => {
      // Hub CMS không với tới được -> vẫn trả game với tên từ Hub
      const games = await authed('get', '/api/v1/hub/games').expect(200);
      expect(games.body.items).toEqual([{ gameId: '35', name: 'Game e2e', logoUrl: null, cms: 'unknown' }]);
      await authed('get', '/api/v1/hub/games/abc/check').expect(400);
      expect((await authed('get', '/api/v1/hub/games/35/check').expect(200)).body).toMatchObject({ ok: null, gameId: '35' });

      await authed('post', '/api/v1/projects').send({ name: `${tag}-game`, templateId, gameId: 'abc' }).expect(400);
      const denied = await authed('post', '/api/v1/projects').send({ name: `${tag}-game`, templateId, gameId: '36' }).expect(403);
      expect(denied.body.error).toMatchObject({ code: ErrorCodes.Forbidden, details: { upstream: 'hub', gameId: '36' } });
      const p = await authed('post', '/api/v1/projects').send({ name: `${tag}-game`, templateId, gameId: '35' }).expect(201);
      expect(p.body.gameId).toBe('35');
      expect((await authed('get', `/api/v1/projects/${p.body.id}`).expect(200)).body.gameId).toBe('35');

      await authed('patch', `/api/v1/projects/${p.body.id}`).send({ gameId: '36' }).expect(403);
      await authed('patch', `/api/v1/projects/${p.body.id}`).send({}).expect(400);
      const cleared = await authed('patch', `/api/v1/projects/${p.body.id}`).send({ gameId: null, name: `${tag}-game-2` }).expect(200);
      expect(cleared.body).toMatchObject({ gameId: null, name: `${tag}-game-2` });

      const hub = app.get<FakeHubClient>(HUB_CLIENT);
      hub.down = true;
      try {
        const before = await db.project.count({ where: { name: { startsWith: `${tag}-down` } } });
        const r = await authed('post', '/api/v1/projects').send({ name: `${tag}-down`, templateId, gameId: '35' }).expect(503);
        expect(r.body.error.code).toBe(ErrorCodes.Unavailable);
        await authed('get', '/api/v1/hub/games').expect(503);
        expect(await db.project.count({ where: { name: { startsWith: `${tag}-down` } } })).toBe(before);
      } finally {
        hub.down = false;
      }

      const audit = await authed('get', `/api/v1/projects/${p.body.id}/audit?limit=10`).expect(200);
      expect(audit.body.items.map((i: { action: string }) => i.action)).toEqual(expect.arrayContaining(['project.created', 'project.updated']));
    });

    it('chưa clone thì chưa lưu manifest, preview, deploy được (409)', async () => {
      const m = { schemaVersion: 1, projectId, source: { repositoryId: 'r', commitSha: 'abc1234' } };
      await authed('put', `/api/v1/projects/${projectId}/manifest`).send({ expectedVersion: 0, manifest: m }).expect(409);
      await authed('post', `/api/v1/projects/${projectId}/preview`).send({ manifestVersion: 1 }).expect(409);
      await authed('post', `/api/v1/projects/${projectId}/deployments`).send({ manifestVersion: 1 }).expect(409);
    });

    it('clone: 202 + job QUEUED có payload trong hàng đợi Postgres; không clone được khi đang chạy', async () => {
      const r = await authed('post', `/api/v1/projects/${projectId}/clone`).expect(202);
      expect(r.body).toMatchObject({ status: 'QUEUED', statusUrl: `/api/v1/jobs/${r.body.jobId}` });
      const job = await authed('get', `/api/v1/jobs/${r.body.jobId}`).expect(200);
      expect(job.body).toMatchObject({ type: 'clone', status: 'QUEUED', projectId });
      expect((await db.job.findUniqueOrThrow({ where: { id: r.body.jobId } })).payload).toMatchObject({ jobId: r.body.jobId, projectId });
      expect((await db.project.findUniqueOrThrow({ where: { id: projectId } })).status).toBe('CLONING');
      await authed('post', `/api/v1/projects/${projectId}/clone`).expect(409);

      // kể cả khi trạng thái project cho phép, unique index một phần trên jobs chặn job clone thứ hai còn chạy
      await db.project.update({ where: { id: projectId }, data: { status: 'DRAFT' } });
      const dup = await authed('post', `/api/v1/projects/${projectId}/clone`).expect(409);
      expect(dup.body.error.code).toBe(ErrorCodes.Conflict);
      expect(dup.body.error.details).toEqual({ activeJob: { jobId: r.body.jobId, type: 'clone', status: 'QUEUED', statusUrl: `/api/v1/jobs/${r.body.jobId}` } });
      expect(await db.job.count({ where: { projectId, jobType: 'clone', status: 'QUEUED' } })).toBe(1);

      // huỷ được job còn QUEUED
      const cancelled = await authed('post', `/api/v1/jobs/${r.body.jobId}/cancel`).expect(200);
      expect(cancelled.body.status).toBe('CANCELED');
      await authed('post', `/api/v1/jobs/${r.body.jobId}/cancel`).expect(409);

      // mô phỏng worker đã pin xong (worker có test riêng)
      await db.project.update({ where: { id: projectId }, data: { status: 'READY', sourceCommitSha: 'a'.repeat(40) } });
    });

    describe('manifest', () => {
      const manifest = (over: Record<string, unknown> = {}) => ({ schemaVersion: 1, projectId, source: { repositoryId: 'r1', commitSha: 'a'.repeat(40) }, content: { 'home.title': { value: 'Xin chào' } }, theme: { colors: { primary: '#D97706' } }, ...over });

      it('404 khi chưa có; lưu version 1; lưu tiếp version 2; xung đột -> 409', async () => {
        await authed('get', `/api/v1/projects/${projectId}/manifest`).expect(404);

        const v1 = await authed('put', `/api/v1/projects/${projectId}/manifest`).send({ expectedVersion: 0, manifest: manifest() }).expect(200);
        expect(v1.body.version).toBe(1);
        const v2 = await authed('put', `/api/v1/projects/${projectId}/manifest`).send({ expectedVersion: 1, manifest: manifest({ content: { 'home.title': { value: 'Bản 2' } } }) }).expect(200);
        expect(v2.body.version).toBe(2);

        const stale = await authed('put', `/api/v1/projects/${projectId}/manifest`).send({ expectedVersion: 1, manifest: manifest() }).expect(409);
        expect(stale.body.error).toMatchObject({ code: 'VERSION_CONFLICT', details: { currentVersion: 2 } });

        // snapshot bất biến: version 1 vẫn nguyên văn
        const old = await authed('get', `/api/v1/projects/${projectId}/manifests/1`).expect(200);
        expect(old.body.manifest.content['home.title'].value).toBe('Xin chào');
        const history = await authed('get', `/api/v1/projects/${projectId}/manifests`).expect(200);
        expect(history.body.items.map((x: { version: number }) => x.version)).toEqual([2, 1]);
        expect((await authed('get', `/api/v1/projects/${projectId}/manifest`).expect(200)).body.version).toBe(2);
      });

      it('hai người lưu cùng lúc: đúng một người thắng', async () => {
        const cur = (await authed('get', `/api/v1/projects/${projectId}/manifest`)).body.version as number;
        const rs = await Promise.all([1, 2, 3].map((i) => authed('put', `/api/v1/projects/${projectId}/manifest`).send({ expectedVersion: cur, manifest: manifest({ content: { 'home.title': { value: `song song ${i}` } } }) })));
        expect(rs.filter((r) => r.status === 200)).toHaveLength(1);
        expect(rs.filter((r) => r.status === 409)).toHaveLength(2);
      });

      it.each([
        ['slot asset lạ', { assets: { 'khong.co': { objectKey: `projects/X/assets/a.png`, mimeType: 'image/png' } } }, 'assets'],
        ['khoá content lạ', { content: { 'trang.la': { value: 'x' } } }, 'content.trang.la'],
        ['token theme lạ', { theme: { colors: { tim: '#fff' } } }, 'theme.colors.tim'],
        ['CSS @import', { styles: { customCss: '@import url(https://evil.test/x.css);' } }, 'styles.customCss'],
        ['commit khác commit đã pin', { source: { repositoryId: 'r1', commitSha: 'b'.repeat(40) } }, 'source.commitSha'],
        ['projectId khác', { projectId: 'project-khac' }, 'projectId'],
      ])('từ chối %s -> 422 MANIFEST_INVALID', async (_n, over, path) => {
        const cur = (await authed('get', `/api/v1/projects/${projectId}/manifest`)).body.version as number;
        const r = await authed('put', `/api/v1/projects/${projectId}/manifest`).send({ expectedVersion: cur, manifest: manifest(over) }).expect(422);
        expect(r.body.error.code).toBe('MANIFEST_INVALID');
        expect(JSON.stringify(r.body.error.details.problems)).toContain(path);
      });

      it('không lưu secret/field lạ làm hỏng schema, và không cho objectKey trỏ project khác', async () => {
        const cur = (await authed('get', `/api/v1/projects/${projectId}/manifest`)).body.version as number;
        const r = await authed('put', `/api/v1/projects/${projectId}/manifest`)
          .send({ expectedVersion: cur, manifest: manifest({ assets: { 'home.logo': { objectKey: 'projects/project-khac/assets/x.png', mimeType: 'image/png' } } }) })
          .expect(422);
        expect(JSON.stringify(r.body.error.details.problems)).toContain('objectKey');
      });
    });

    describe('asset', () => {
      const session = (over: Record<string, unknown> = {}) => ({ assetKey: 'home.logo', filename: 'logo.png', mimeType: 'image/png', sizeBytes: PNG.length, ...over });

      it('từ chối MIME ngoài allowlist (kể cả SVG), slot lạ và file quá lớn', async () => {
        await authed('post', `/api/v1/projects/${projectId}/assets/upload-session`).send(session({ mimeType: 'image/svg+xml' })).expect(400);
        await authed('post', `/api/v1/projects/${projectId}/assets/upload-session`).send(session({ mimeType: 'application/x-msdownload' })).expect(400);
        await authed('post', `/api/v1/projects/${projectId}/assets/upload-session`).send(session({ assetKey: 'slot.la' })).expect(400);
        await authed('post', `/api/v1/projects/${projectId}/assets/upload-session`).send(session({ sizeBytes: 10 * 1024 * 1024 * 1024 })).expect(400);
        await authed('post', `/api/v1/projects/${projectId}/assets/upload-session`).send(session({ assetKey: 'home.hero', mimeType: 'image/gif' })).expect(400); // slot hero không nhận gif
      });

      it('upload thật lên S3 bằng presigned URL -> complete -> READY -> manifest tham chiếu được', async () => {
        const s = await authed('post', `/api/v1/projects/${projectId}/assets/upload-session`).send(session({ filename: '../../etc/passwd.png' })).expect(201);
        expect(s.body.objectKey).toMatch(new RegExp(`^projects/${projectId}/assets/[0-9a-f-]{36}\\.png$`)); // key do server sinh, không chứa tên file
        expect(s.body.objectKey).not.toContain('passwd');

        // chưa upload thì complete lỗi
        await authed('post', `/api/v1/projects/${projectId}/assets/${s.body.assetId}/complete`).expect(400);

        const put = await fetch(s.body.uploadUrl as string, { method: 'PUT', headers: { 'Content-Type': 'image/png' }, body: PNG });
        expect(put.ok).toBe(true);
        const done = await authed('post', `/api/v1/projects/${projectId}/assets/${s.body.assetId}/complete`).expect(200);
        expect(done.body.status).toBe('READY');

        const cur = (await authed('get', `/api/v1/projects/${projectId}/manifest`)).body.version as number;
        const m = { schemaVersion: 1, projectId, source: { repositoryId: 'r1', commitSha: 'a'.repeat(40) }, assets: { 'home.logo': { objectKey: s.body.objectKey, mimeType: 'image/png' } } };
        await authed('put', `/api/v1/projects/${projectId}/manifest`).send({ expectedVersion: cur, manifest: m }).expect(200);
        expect((await authed('get', `/api/v1/projects/${projectId}/assets`).expect(200)).body.items.length).toBeGreaterThan(0);
      });

      it('file có nội dung không khớp MIME đã khai bị từ chối và xoá', async () => {
        const s = await authed('post', `/api/v1/projects/${projectId}/assets/upload-session`).send(session({ sizeBytes: 20 })).expect(201);
        const fake = new TextEncoder().encode('<?php echo 1; ?> day la script');
        await fetch(s.body.uploadUrl as string, { method: 'PUT', headers: { 'Content-Type': 'image/png' }, body: fake.slice(0, 20) });
        const r = await authed('post', `/api/v1/projects/${projectId}/assets/${s.body.assetId}/complete`).expect(400);
        expect(r.body.error.message).toMatch(/không khớp/);
        expect((await db.asset.findUniqueOrThrow({ where: { id: s.body.assetId } })).status).toBe('REJECTED');
      });

      it('kích thước thực tế khác khai báo bị từ chối', async () => {
        const s = await authed('post', `/api/v1/projects/${projectId}/assets/upload-session`).send(session({ sizeBytes: 16 })).expect(201);
        // presigned URL ràng buộc ContentLength nên PUT sai kích thước bị storage từ chối hoặc complete từ chối
        const put = await fetch(s.body.uploadUrl as string, { method: 'PUT', headers: { 'Content-Type': 'image/png' }, body: new Uint8Array(64) }).catch(() => null);
        if (put?.ok) await authed('post', `/api/v1/projects/${projectId}/assets/${s.body.assetId}/complete`).expect(400);
        else expect(put?.ok ?? false).toBe(false);
      });
    });

    describe('slots', () => {
      const sha = 'a'.repeat(40);
      const slot = (over: Partial<AssetMapSlot>): AssetMapSlot => ({
        key: 'x', file: 'assets/images/x.png', kind: 'image', role: 'bg', variant: 'all', mimeType: 'image/png', bytes: PNG.length, width: 10, height: 10,
        bucket: 'section', page: 'home', section: 'hero', block: null, group: null, usedInSections: [], acceptedMime: ['image/png', 'image/webp'],
        aiGeneratable: true, detection: { method: 'folder+reference', confidence: 0.95 }, originalObjectKey: null, ...over,
      });

      it('chưa phân tích -> 409 ANALYSIS_NOT_READY kèm trạng thái', async () => {
        await db.project.update({ where: { id: projectId }, data: { analysis: { status: 'source_unavailable', sourceCommitSha: sha, adapterKey: 'example-template', analyzedAt: new Date().toISOString(), warnings: ['thiếu source'], assetMap: null } } });
        const r = await authed('get', `/api/v1/projects/${projectId}/slots`).expect(409);
        expect(r.body.error).toMatchObject({ code: ErrorCodes.AnalysisNotReady, details: { projectStatus: 'READY', analysisStatus: 'source_unavailable' } });
      });

      it('trả slot theo trang -> section -> nhóm, kèm ảnh gốc (presigned) và giá trị manifest hiện tại; ETag -> 304; lọc kind', async () => {
        const heroKey = `templates/${templateId}/${sha}/assets/images/home/hero/bg-hero--pc.png`;
        await app.get<ObjectStorage>(OBJECT_STORAGE).put({ key: heroKey, body: PNG, contentType: 'image/png' });
        const assetMap: AssetMap = {
          version: 1,
          detector: { name: 'test', version: '0' },
          sections: [{ page: 'home', name: 'hero', order: 0 }],
          slots: [
            slot({ key: 'home.hero.bg.pc', name: 'hero 01 - Nền hero', variant: 'pc', file: 'assets/images/home/hero/bg-hero--pc.png', originalObjectKey: heroKey }),
            slot({ key: 'home.hero.bg.mb', variant: 'mb', file: 'assets/images/home/hero/bg-hero--mb.png' }),
            slot({ key: 'home.hero.icon-play', kind: 'icon', role: 'icon', file: 'assets/images/home/hero/icon-play.png', aiGeneratable: false }),
            slot({ key: 'home.logo', bucket: 'layout', page: null, section: null, block: 'header', role: 'logo', aiGeneratable: false }),
          ],
          colors: { tokens: [{ token: 'primary', value: '#d97706' }], bySection: { 'home.hero': ['#ffffff'] } },
          warnings: [],
        };
        await db.project.update({ where: { id: projectId }, data: { analysis: { status: 'analyzed', sourceCommitSha: sha, adapterKey: 'example-template', analyzedAt: new Date().toISOString(), warnings: [], assetMap } } });

        const r = await authed('get', `/api/v1/projects/${projectId}/slots`).expect(200);
        const body = projectSlotsResponseSchema.parse(r.body);
        expect(r.headers['etag']).toMatch(/^W\//);
        expect(body.counts.total).toBe(4);
        const hero = body.pages.find((p) => p.page === 'home')!.sections.find((s) => s.name === 'hero')!;
        const slots = hero.groups.flatMap((g) => g.slots);
        const pc = slots.find((s) => s.key === 'home.hero.bg.pc')!;
        expect(pc.pairKey).toBe('home.hero.bg.mb');
        // Tên hiển thị; slot của asset map cũ (không có name) trả key
        expect(pc.name).toBe('hero 01 - Nền hero');
        expect(slots.find((s) => s.key === 'home.hero.bg.mb')!.name).toBe('home.hero.bg.mb');
        expect(pc.original?.file).toBe('assets/images/home/hero/bg-hero--pc.png');
        const img = await fetch(pc.original!.url);
        expect(img.ok).toBe(true);
        expect(new Uint8Array(await img.arrayBuffer())).toEqual(PNG);
        expect(slots.find((s) => s.key === 'home.hero.bg.mb')!.original).toBeNull();
        // home.logo đã được thay ở test asset
        const logo = body.layout.find((b) => b.block === 'header')!.slots[0]!;
        expect(logo.current?.objectKey).toMatch(new RegExp(`^projects/${projectId}/assets/`));
        expect(logo.current?.assetId).not.toBeNull();
        expect(body.counts.overridden).toBeGreaterThanOrEqual(1);

        await authed('get', `/api/v1/projects/${projectId}/slots`).set('If-None-Match', r.headers['etag'] as string).expect(304);

        const icons = projectSlotsResponseSchema.parse((await authed('get', `/api/v1/projects/${projectId}/slots?kind=icon`).expect(200)).body);
        expect(icons.pages.flatMap((p) => p.sections.flatMap((s) => s.groups.flatMap((g) => g.slots.map((x) => x.key))))).toEqual(['home.hero.icon-play']);
        await authed('get', `/api/v1/projects/${projectId}/slots?kind=svg`).expect(400);
      });

      it('thay ảnh slot do detector tìm ra (adapter không khai báo): upload + lưu manifest; MIME sai / slot lạ bị chặn', async () => {
        const key = 'home.hero.bg.pc';
        const req = (over: Record<string, unknown> = {}) => ({ assetKey: key, filename: 'bg.png', mimeType: 'image/png', sizeBytes: PNG.length, ...over });
        await authed('post', `/api/v1/projects/${projectId}/assets/upload-session`).send(req({ mimeType: 'image/jpeg' })).expect(400); // slot chỉ nhận png, webp
        await authed('post', `/api/v1/projects/${projectId}/assets/upload-session`).send(req({ assetKey: 'home.hero.khong-co' })).expect(400);

        const s = await authed('post', `/api/v1/projects/${projectId}/assets/upload-session`).send(req()).expect(201);
        expect((await fetch(s.body.uploadUrl as string, { method: 'PUT', headers: { 'Content-Type': 'image/png' }, body: PNG })).ok).toBe(true);
        await authed('post', `/api/v1/projects/${projectId}/assets/${s.body.assetId}/complete`).expect(200);

        const cur = (await authed('get', `/api/v1/projects/${projectId}/manifest`).expect(200)).body;
        const put = (assets: Record<string, unknown>) =>
          authed('put', `/api/v1/projects/${projectId}/manifest`).send({ expectedVersion: cur.version, manifest: { ...cur.manifest, assets: { ...cur.manifest.assets, ...assets } } });
        const bad = await put({ [key]: { objectKey: s.body.objectKey, mimeType: 'image/gif' } }).expect(422);
        expect(bad.body.error.details.problems).toEqual(expect.arrayContaining([expect.objectContaining({ path: `assets.${key}.mimeType` })]));
        await put({ 'home.khong-co': { objectKey: s.body.objectKey, mimeType: 'image/png' } }).expect(422);
        await put({ [key]: { objectKey: s.body.objectKey, mimeType: 'image/png' } }).expect(200);

        const body = projectSlotsResponseSchema.parse((await authed('get', `/api/v1/projects/${projectId}/slots`).expect(200)).body);
        const pc = body.pages[0]!.sections[0]!.groups.flatMap((g) => g.slots).find((x) => x.key === key)!;
        expect(pc.current).toMatchObject({ objectKey: s.body.objectKey, assetId: s.body.assetId });
        expect(pc.original).not.toBeNull(); // ảnh gốc vẫn trả để so sánh / về gốc
      });

      it('nhóm slot giống nhau: gợi ý / trùng hệt, gộp, thay ảnh áp cả nhóm, MIME chung, bỏ khỏi nhóm, tách, quyền, audit', async () => {
        const p = await authed('post', '/api/v1/projects').send({ name: `${tag}-groups`, templateId }).expect(201);
        const pid = p.body.id as string;
        const assetMap: AssetMap = {
          version: 1,
          detector: { name: 'test', version: '0.5.0' },
          sections: [{ page: 'home', name: 'hero', order: 1 }],
          slots: [
            slot({ key: 'home.hero.btn-apk', name: 'hero 01 - Nút APK', role: 'btn', file: 'assets/images/home/hero/btn-apk.png' }),
            slot({ key: 'layout.side-menu.btn-apk', name: 'side-menu 01 - Nút APK', role: 'btn', bucket: 'layout', page: null, section: null, block: 'side-menu', file: 'assets/images/layout/side-menu/btn-apk.png' }),
            slot({ key: 'home.hero.btn-ios', name: 'hero 02 - Nút iOS', role: 'btn', width: 40, acceptedMime: ['image/png', 'image/jpeg'], file: 'assets/images/home/hero/btn-ios.png' }),
            slot({ key: 'home.hero.btn-pc', name: 'hero 03 - Nút PC', role: 'btn', width: 50, file: 'assets/images/home/hero/btn-pc.png' }),
          ],
          similarGroups: [
            { id: 'sg-same1', slotKeys: ['home.hero.btn-apk', 'layout.side-menu.btn-apk'], identical: true, maxDelta: { w: 0, h: 0 } },
            { id: 'sg-size1', slotKeys: ['home.hero.btn-ios', 'home.hero.btn-pc'], identical: false, maxDelta: { w: 10, h: 0 } },
          ],
          colors: { tokens: [], bySection: {} },
          warnings: [],
        };
        await db.project.update({ where: { id: pid }, data: { status: 'READY', sourceCommitSha: sha, analysis: { status: 'analyzed', sourceCommitSha: sha, adapterKey: 'example-template', analyzedAt: new Date().toISOString(), warnings: [], assetMap } } });
        const slotsOf = async () => projectSlotsResponseSchema.parse((await authed('get', `/api/v1/projects/${pid}/slots`).expect(200)).body);
        const base = `/api/v1/projects/${pid}/slot-groups`;

        let v = await slotsOf();
        expect(v.mergedGroups.map((g) => [g.id, g.source, g.name])).toEqual([['sg-same1', 'identical', 'hero 01 - Nút APK (×2)']]);
        expect(v.suggestedGroups.map((g) => g.id)).toEqual(['sg-size1']);

        // Không có quyền project:update -> 403
        iam.state.allowed = new Set([Actions.ProjectView]);
        await authed('post', base).send({ slotKeys: ['home.hero.btn-ios', 'home.hero.btn-pc'] }).expect(403);
        iam.state.allowed = new Set<string>(ALL_ACTIONS);

        await authed('post', base).send({ slotKeys: ['home.hero.btn-ios', 'home.khong-co'] }).expect(400);
        await authed('post', base).send({ slotKeys: ['home.hero.btn-ios', 'home.hero.btn-apk'] }).expect(409); // btn-apk thuộc nhóm trùng hệt
        const merged = await authed('post', base).send({ slotKeys: ['home.hero.btn-ios', 'home.hero.btn-pc'], suggestionId: 'sg-size1' }).expect(201);
        expect(merged.body).toMatchObject({ manifestVersion: 1, groupId: expect.stringMatching(/^mg-/) });
        const mg = merged.body.groupId as string;
        v = await slotsOf();
        expect(v.suggestedGroups).toEqual([]);
        expect(v.mergedGroups.find((g) => g.id === mg)).toMatchObject({ source: 'user', size: 2, acceptedMime: ['image/png'], name: 'hero 02 - Nút iOS (×2)' });
        expect(v.manifestVersion).toBe(1);

        // Ảnh cho nhóm phải hợp với mọi thành viên: btn-ios nhận jpeg nhưng btn-pc thì không
        const jpeg = await authed('post', `/api/v1/projects/${pid}/assets/upload-session`).send({ assetKey: 'home.hero.btn-ios', filename: 'a.jpg', mimeType: 'image/jpeg', sizeBytes: 10 }).expect(400);
        expect(jpeg.body.error.message).toContain('hero 03 - Nút PC không nhận image/jpeg');

        // Thay ảnh một thành viên -> manifest lưu cho cả nhóm
        const s = await authed('post', `/api/v1/projects/${pid}/assets/upload-session`).send({ assetKey: 'home.hero.btn-ios', filename: 'a.png', mimeType: 'image/png', sizeBytes: PNG.length }).expect(201);
        expect((await fetch(s.body.uploadUrl as string, { method: 'PUT', headers: { 'Content-Type': 'image/png' }, body: PNG })).ok).toBe(true);
        await authed('post', `/api/v1/projects/${pid}/assets/${s.body.assetId}/complete`).expect(200);
        const cur = (await authed('get', `/api/v1/projects/${pid}/manifest`).expect(200)).body;
        const ref = { objectKey: s.body.objectKey, mimeType: 'image/png' };
        const saved = await authed('put', `/api/v1/projects/${pid}/manifest`).send({ expectedVersion: cur.version, manifest: { ...cur.manifest, assets: { 'home.hero.btn-ios': ref } } }).expect(200);
        expect(saved.body.manifest.assets).toEqual({ 'home.hero.btn-ios': ref, 'home.hero.btn-pc': ref });
        expect(saved.body.manifest.slotGroups.merged[0].id).toBe(mg);
        v = await slotsOf();
        expect(v.mergedGroups.find((g) => g.id === mg)!.sameImage).toBe(true);

        // Bỏ một thành viên: nhóm 2 slot không còn; tách nhóm trùng hệt: không tự gộp lại
        const removed = await authed('delete', `${base}/${mg}/slots/home.hero.btn-pc`).expect(200);
        expect(removed.body).toMatchObject({ manifestVersion: 3, groupId: null });
        await authed('delete', `${base}/${mg}`).expect(404);
        await authed('delete', `${base}/sg-same1`).expect(200);
        v = await slotsOf();
        expect(v.mergedGroups).toEqual([]);
        expect(v.suggestedGroups.map((g) => g.id)).toEqual(['sg-size1']);
        // Ảnh đã thay giữ nguyên sau khi tách
        expect(v.pages[0]!.sections[0]!.groups.flatMap((g) => g.slots).find((x) => x.key === 'home.hero.btn-pc')!.current?.objectKey).toBe(s.body.objectKey);

        const audit = await db.auditLog.findMany({ where: { projectId: pid, action: { startsWith: 'slot_group.' } }, orderBy: { id: 'asc' } });
        expect(audit.map((a) => a.action)).toEqual(['slot_group.merged', 'slot_group.member_removed', 'slot_group.split']);
      });

      it('template t0xx dùng adapter chung (ADR 0004): tạo được, capabilities có slot detector, lưu manifest thay ảnh + màu', async () => {
        const repo = await authed('post', '/api/v1/repositories').send({ name: `${tag}-repo-t030`, provider: 'github', remoteUrl: 'https://github.com/x/t030.git' }).expect(201);
        const tpl = await authed('post', '/api/v1/templates').send({ repositoryId: repo.body.id, name: `${tag}-t030`, adapterKey: 't030-giang-ho-ky-ngo' }).expect(201);
        expect(tpl.body.adapterVersion).toBe('0.1.0');

        const key = 'home.hero.bg-hero.mb';
        const caps = (await authed('get', `/api/v1/templates/${tpl.body.id}/capabilities`).expect(200)).body;
        expect(Object.keys(caps.assetSlots).length).toBeGreaterThan(100);
        expect(caps.assetSlots[key].acceptedMime).toContain('image/png');
        expect(caps.themeTokens).toContain('gold');
        expect(caps.contentKeys).toEqual([]);

        const p = await authed('post', '/api/v1/projects').send({ name: `${tag}-t030-proj`, templateId: tpl.body.id }).expect(201);
        const pid = p.body.id as string;
        await db.project.update({ where: { id: pid }, data: { status: 'READY', sourceCommitSha: sha } });

        const s = await authed('post', `/api/v1/projects/${pid}/assets/upload-session`).send({ assetKey: key, filename: 'bg.png', mimeType: 'image/png', sizeBytes: PNG.length }).expect(201);
        expect((await fetch(s.body.uploadUrl as string, { method: 'PUT', headers: { 'Content-Type': 'image/png' }, body: PNG })).ok).toBe(true);
        await authed('post', `/api/v1/projects/${pid}/assets/${s.body.assetId}/complete`).expect(200);

        const m = (over: Record<string, unknown>) => ({ schemaVersion: 1, projectId: pid, source: { repositoryId: 'r1', commitSha: sha }, assets: { [key]: { objectKey: s.body.objectKey, mimeType: 'image/png' } }, ...over });
        const bad = await authed('put', `/api/v1/projects/${pid}/manifest`).send({ expectedVersion: 0, manifest: m({ content: { 'home.title': { value: 'x' } } }) }).expect(422);
        expect(bad.body.error.details.problems).toEqual([expect.objectContaining({ path: 'content.home.title' })]);
        const ok = await authed('put', `/api/v1/projects/${pid}/manifest`).send({ expectedVersion: 0, manifest: m({ theme: { colors: { gold: '#112233' } } }) }).expect(200);
        expect(ok.body.version).toBe(1);
        const saved = (await authed('get', `/api/v1/projects/${pid}/manifest`).expect(200)).body;
        expect(saved.manifest.assets[key].objectKey).toBe(s.body.objectKey);
        expect(saved.manifest.theme.colors.gold).toBe('#112233');
      });
    });

    describe('sinh ảnh AI (driver noop, worker chạy trong test)', () => {
      const sha = 'c'.repeat(40);
      let pid: string;
      let worker: TestingModule;
      const base = () => `/api/v1/projects/${pid}/assets/generations`;
      const gen = (over: Record<string, unknown> = {}) => ({ assetKey: 'home.hero.bg', prompt: 'núi tuyết lúc hoàng hôn', count: 2, idempotencyKey: crypto.randomUUID(), ...over });
      /** Chạy đúng job `generate` này bằng processor thật của worker (không bật vòng lặp nhận job). */
      const runJob = async (jobId: string) => {
        const { GenerateProcessor } = await import('../../worker/src/processors/generate.processor.js');
        const job = await jobStore.claimNext(db, { ids: [jobId] });
        expect(job?.jobType).toBe('generate');
        await worker.get(GenerateProcessor).handle(job!);
      };
      type SharpFn = (b: Uint8Array) => { metadata(): Promise<{ width?: number; height?: number; format?: string }> };
      // sharp là dependency của worker, API không cần: nạp từ thư mục worker.
      const sharpOf = () => createRequire(resolve(import.meta.dirname, '../../worker/package.json'))('sharp') as SharpFn;

      beforeAll(async () => {
        const { WorkerModule } = await import('../../worker/src/worker.module.js');
        worker = await Test.createTestingModule({ imports: [WorkerModule] }).compile();

        const p = await authed('post', '/api/v1/projects').send({ name: `${tag}-ai`, templateId }).expect(201);
        pid = p.body.id as string;
        const s = (over: Partial<AssetMapSlot>): AssetMapSlot => ({
          key: 'x', file: 'assets/images/home/hero/x.png', kind: 'image', role: 'bg', variant: 'all', mimeType: 'image/png', bytes: 100, width: 320, height: 160,
          bucket: 'section', page: 'home', section: 'hero', block: null, group: null, usedInSections: [], acceptedMime: ['image/png', 'image/webp'],
          aiGeneratable: true, detection: { method: 'folder', confidence: 1 }, originalObjectKey: null, ...over,
        });
        const assetMap: AssetMap = {
          version: 1,
          detector: { name: 'test', version: '0' },
          sections: [{ page: 'home', name: 'hero', order: 1 }],
          slots: [
            s({ key: 'home.hero.bg', file: 'assets/images/home/hero/bg-hero.png' }),
            s({ key: 'home.hero.title', role: 'title', file: 'assets/images/home/hero/title-hero.png', aiGeneratable: false }),
            // Detector đánh dấu sinh được nhưng tên file là nút có chữ: API vẫn chặn.
            s({ key: 'home.hero.btn-start', role: 'btn', file: 'assets/images/home/hero/btn-start.png' }),
            s({ key: 'home.hero.art', role: 'art', file: 'assets/images/home/hero/art-hero.png', width: 200, height: 300, acceptedMime: ['image/png'] }),
          ],
          colors: { tokens: [], bySection: { 'home.hero': ['#112233', '#ffeedd'] } },
          warnings: [],
        };
        await db.project.update({ where: { id: pid }, data: { status: 'READY', sourceCommitSha: sha, analysis: { status: 'analyzed', sourceCommitSha: sha, adapterKey: 'example-template', analyzedAt: new Date().toISOString(), warnings: [], assetMap } } });
      });

      afterAll(async () => {
        await db.job.updateMany({ where: { projectId: pid, jobType: 'generate', status: { in: ['QUEUED', 'RETRYING'] } }, data: { status: 'CANCELED' } });
        await worker?.close();
      });

      it('quyền riêng project:generate; slot chữ / slot lạ / tham số sai bị từ chối', async () => {
        iam.state.allowed = new Set(ALL_ACTIONS.filter((a) => a !== Actions.ProjectGenerate));
        await authed('post', base()).send(gen()).expect(403);
        iam.state.allowed = new Set<string>(ALL_ACTIONS);

        for (const assetKey of ['home.hero.title', 'home.hero.btn-start']) {
          const r = await authed('post', base()).send(gen({ assetKey })).expect(400);
          expect(r.body.error.message).toMatch(/chữ/);
        }
        await authed('post', base()).send(gen({ assetKey: 'home.hero.khong-co' })).expect(400);
        await authed('post', base()).send(gen({ count: 5 })).expect(400);
        await authed('post', base()).send(gen({ prompt: 'x' })).expect(400);
        expect(await db.aiGeneration.count({ where: { projectId: pid } })).toBe(0);
      });

      it('tạo -> job generate -> worker (noop) -> asset READY đúng kích thước slot -> chọn vào manifest; idempotency', async () => {
        const body = gen();
        const r = await authed('post', base()).send(body).expect(202);
        expect(r.body).toMatchObject({ status: 'QUEUED', reused: false, quota: { userUsed: 2 } });
        const job = await db.job.findUniqueOrThrow({ where: { id: r.body.jobId } });
        expect(job.payload).toEqual(expect.objectContaining({ generationId: r.body.generationId, projectId: pid }));
        expect(JSON.stringify(job.payload)).not.toContain(body.prompt); // payload không mang prompt

        // Bấm lại cùng idempotencyKey: cùng generation/job, không tạo thêm, không tính hạn mức lần nữa.
        const again = await authed('post', base()).send(body).expect(202);
        expect(again.body).toMatchObject({ generationId: r.body.generationId, jobId: r.body.jobId, reused: true, quota: { userUsed: 2 } });
        expect(await db.aiGeneration.count({ where: { projectId: pid } })).toBe(1);
        // Cùng key, khác nội dung -> 409
        await authed('post', base()).send({ ...body, prompt: 'một prompt khác hẳn' }).expect(409);

        await runJob(r.body.jobId as string);
        expect((await authed('get', `/api/v1/jobs/${r.body.jobId}`).expect(200)).body.status).toBe('SUCCEEDED');
        const g = (await authed('get', `${base()}/${r.body.generationId}`).expect(200)).body;
        expect(g).toMatchObject({ status: 'SUCCEEDED', provider: 'noop', width: 320, height: 160, outputMime: 'image/webp', preset: 'background' });
        expect(g.candidates).toHaveLength(2);
        const sharp = sharpOf();
        for (const c of g.candidates as { url: string; objectKey: string; assetId: string }[]) {
          expect(c.objectKey).toMatch(new RegExp(`^projects/${pid}/assets/.+\\.webp$`));
          const img = new Uint8Array(await (await fetch(c.url)).arrayBuffer());
          expect(await sharp(img).metadata()).toMatchObject({ width: 320, height: 160, format: 'webp' });
          expect(await db.asset.findUniqueOrThrow({ where: { id: c.assetId } })).toMatchObject({ status: 'READY', source: 'ai', generationId: r.body.generationId, assetKey: 'home.hero.bg' });
        }
        // Bản thô tạm đã dọn
        expect(await app.get<ObjectStorage>(OBJECT_STORAGE).head(`ai-tmp/${r.body.generationId}/meta.json`)).toBeNull();

        // Chọn ảnh: đi qua luồng manifest hiện có với expectedVersion
        const chosen = g.candidates[0] as { objectKey: string; assetId: string };
        const manifest = { schemaVersion: 1, projectId: pid, source: { repositoryId: 'r1', commitSha: sha }, assets: { 'home.hero.bg': { objectKey: chosen.objectKey, mimeType: 'image/webp' } } };
        const put = await authed('put', `/api/v1/projects/${pid}/manifest`).send({ expectedVersion: 0, manifest });
        expect(put.status, JSON.stringify(put.body)).toBe(200);
        const slots = projectSlotsResponseSchema.parse((await authed('get', `/api/v1/projects/${pid}/slots`).expect(200)).body);
        const bg = slots.pages[0]!.sections[0]!.groups.flatMap((x) => x.slots).find((x) => x.key === 'home.hero.bg')!;
        expect(bg.current).toMatchObject({ objectKey: chosen.objectKey, assetId: chosen.assetId });

        const audit = await db.auditLog.findMany({ where: { projectId: pid }, select: { action: true } });
        expect(audit.map((a) => a.action)).toEqual(expect.arrayContaining(['asset.generation_requested', 'asset.generated']));
      });

      it('slot nhân vật chỉ nhận PNG: ảnh PNG đúng cỡ', async () => {
        const r = await authed('post', base()).send(gen({ assetKey: 'home.hero.art', count: 1 })).expect(202);
        await runJob(r.body.jobId as string);
        const g = (await authed('get', `${base()}/${r.body.generationId}`).expect(200)).body;
        expect(g).toMatchObject({ status: 'SUCCEEDED', preset: 'character', outputMime: 'image/png' });
        const img = new Uint8Array(await (await fetch(g.candidates[0].url as string)).arrayBuffer());
        expect(await sharpOf()(img).metadata()).toMatchObject({ width: 200, height: 300, format: 'png' });
      });

      it('hạn mức theo ngày: vượt -> 429 QUOTA_EXCEEDED kèm resetAt; lịch sử theo slot có số lượt còn lại', async () => {
        // AI_IMAGE_QUOTA_USER_PER_DAY = 6; đã dùng 3
        await authed('post', base()).send(gen({ count: 3 })).expect(202);
        const over = await authed('post', base()).send(gen({ count: 1 })).expect(429);
        expect(over.body.error).toMatchObject({ code: ErrorCodes.QuotaExceeded, details: { scope: 'user', limit: 6, used: 6 } });
        expect(new Date(over.body.error.details.resetAt as string).getTime()).toBeGreaterThan(Date.now());

        const list = (await authed('get', `${base()}?assetKey=home.hero.bg&limit=1`).expect(200)).body;
        expect(list.items).toHaveLength(1);
        expect(list.nextCursor).not.toBeNull();
        expect(list.quota).toMatchObject({ remaining: 0, userUsed: 6 });
        const next = (await authed('get', `${base()}?assetKey=home.hero.bg&limit=5&cursor=${list.nextCursor}`).expect(200)).body;
        expect(next.items.map((i: { status: string }) => i.status)).toEqual(['SUCCEEDED']);
      });
    });

    describe('preview và deployment', () => {
      it('preview: 202 + previewSessionId; version không tồn tại -> 404; xem và dừng phiên', async () => {
        await authed('post', `/api/v1/projects/${projectId}/preview`).send({ manifestVersion: 999 }).expect(404);
        const r = await authed('post', `/api/v1/projects/${projectId}/preview`).send({ manifestVersion: 1 }).expect(202);
        expect(r.body.previewSessionId).toBeTruthy();
        const s = await authed('get', `/api/v1/projects/${projectId}/preview-sessions/${r.body.previewSessionId}`).expect(200);
        expect(s.body).toMatchObject({ status: 'QUEUED', manifestVersion: 1, previewUrl: null });
        await authed('delete', `/api/v1/projects/${projectId}/preview-sessions/${r.body.previewSessionId}`).expect(204);
        expect((await authed('get', `/api/v1/projects/${projectId}/preview-sessions/${r.body.previewSessionId}`)).body.status).toBe('STOPPED');
        // dừng phiên thì job preview còn chờ bị huỷ, không chặn lần preview sau
        expect((await db.job.findUniqueOrThrow({ where: { id: r.body.jobId } })).status).toBe('CANCELED');
      });

      it('preview bấm trùng: một job + một phiên, lần sau 409 kèm job/phiên đang chạy', async () => {
        const sessionsBefore = await db.previewSession.count({ where: { projectId } });
        // bấm dồn dập cùng lúc: khoá dòng project + unique index chỉ cho một request qua
        const rs = await Promise.all([1, 2, 3].map(() => authed('post', `/api/v1/projects/${projectId}/preview`).send({ manifestVersion: 1 })));
        expect(rs.map((x) => x.status).sort()).toEqual([202, 409, 409]);
        const ok = rs.find((x) => x.status === 202)!;
        for (const dup of rs.filter((x) => x.status === 409)) {
          expect(dup.body.error.code).toBe(ErrorCodes.Conflict);
          expect(dup.body.error.details).toMatchObject({
            reason: 'PREVIEW_IN_PROGRESS',
            activeJob: { jobId: ok.body.jobId, type: 'preview', statusUrl: `/api/v1/jobs/${ok.body.jobId}` },
            previewSessionId: ok.body.previewSessionId,
            manifestVersion: 1,
          });
        }
        expect(await db.previewSession.count({ where: { projectId } })).toBe(sessionsBefore + 1);
        expect(await db.job.count({ where: { projectId, jobType: 'preview', status: { in: ['QUEUED', 'RUNNING', 'RETRYING'] } } })).toBe(1);

        // job đang RUNNING (worker đã nhận) vẫn chặn
        await db.job.update({ where: { id: ok.body.jobId }, data: { status: 'RUNNING' } });
        await authed('post', `/api/v1/projects/${projectId}/preview`).send({ manifestVersion: 1 }).expect(409);

        // index là chốt chặn cuối ở tầng DB, kể cả khi bỏ qua API
        await expect(db.job.create({ data: { projectId, jobType: 'preview', correlationId: `${tag}-dup`, requestedBy: 'e2e' } })).rejects.toMatchObject({ code: 'P2002' });

        // job xong thì preview lại được; huỷ job còn chờ thì phiên của nó chuyển STOPPED
        await db.job.update({ where: { id: ok.body.jobId }, data: { status: 'SUCCEEDED', progress: 100, finishedAt: new Date() } });
        const again = await authed('post', `/api/v1/projects/${projectId}/preview`).send({ manifestVersion: 1 }).expect(202);
        await authed('post', `/api/v1/jobs/${again.body.jobId}/cancel`).expect(200);
        expect((await db.previewSession.findUniqueOrThrow({ where: { id: again.body.previewSessionId } })).status).toBe('STOPPED');
      });

      it('deployment: một project chỉ một deployment chạy; rollback chỉ về bản thành công có artifact', async () => {
        const d1 = await authed('post', `/api/v1/projects/${projectId}/deployments`).send({ manifestVersion: 1 }).expect(202);
        expect(d1.body.deploymentId).toBeTruthy();
        await authed('post', `/api/v1/projects/${projectId}/deployments`).send({ manifestVersion: 1 }).expect(409);

        // deployment đầu chưa SUCCEEDED -> không rollback về nó được
        await authed('post', `/api/v1/projects/${projectId}/rollback`).send({ deploymentId: d1.body.deploymentId }).expect(409);

        // deployment d1 xong nhưng job deploy của nó vẫn QUEUED: unique index trên jobs chặn job deploy thứ hai -> 409,
        // và deployment vừa tạo bị đánh FAILED (không để QUEUED mồ côi chặn các lần sau)
        await db.deployment.update({ where: { id: d1.body.deploymentId }, data: { status: 'SUCCEEDED', artifactRef: 'noop:tot', finishedAt: new Date() } });
        await authed('post', `/api/v1/projects/${projectId}/deployments`).send({ manifestVersion: 1 }).expect(409);
        expect(await db.deployment.count({ where: { projectId, status: 'QUEUED' } })).toBe(0);

        // mô phỏng worker: job deploy của d1 thành công
        await db.job.updateMany({ where: { projectId, jobType: 'deploy', status: 'QUEUED' }, data: { status: 'SUCCEEDED', progress: 100, finishedAt: new Date() } });
        const rb = await authed('post', `/api/v1/projects/${projectId}/rollback`).send({ deploymentId: d1.body.deploymentId }).expect(202);
        expect(rb.body.deploymentId).not.toBe(d1.body.deploymentId); // tạo deployment MỚI
        const created = await db.deployment.findUniqueOrThrow({ where: { id: rb.body.deploymentId } });
        expect(created).toMatchObject({ artifactRef: 'noop:tot', manifestVersion: 1 });

        const list = await authed('get', `/api/v1/projects/${projectId}/deployments`).expect(200);
        expect(list.body.items.map((d: { status: string }) => d.status)).toEqual(['QUEUED', 'FAILED', 'SUCCEEDED']); // mới nhất trước
      });

      it('viewer không deploy được (403) dù xem được', async () => {
        iam.state.allowed = new Set([Actions.ProjectView]);
        await authed('post', `/api/v1/projects/${projectId}/deployments`).send({ manifestVersion: 1 }).expect(403);
        await authed('get', `/api/v1/projects/${projectId}/deployments`).expect(200);
        iam.state.allowed = new Set<string>(ALL_ACTIONS);
      });
    });

    it('audit ghi ai làm gì, không chứa secret', async () => {
      const r = await authed('get', `/api/v1/projects/${projectId}/audit?limit=100`).expect(200);
      const actions = r.body.items.map((i: { action: string }) => i.action);
      expect(actions).toEqual(expect.arrayContaining(['project.created', 'manifest.saved', 'asset.ready', 'deployment.requested']));
      expect(JSON.stringify(r.body)).not.toMatch(/secret|token|password/i);
    });
  });
});
