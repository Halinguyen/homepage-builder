import { describe, expect, it } from 'vitest';
import {
  canTransitionJob,
  createProjectSchema,
  createRepositorySchema,
  gameIdCheckSchema,
  gameIdSchema,
  jobPayloadSchemas,
  projectAnalysisSchema,
  slotsQuerySchema,
  splitAction,
  updateProjectSchema,
} from './index.js';

describe('job state machine', () => {
  it('cho phép đúng các chuyển trạng thái của tài liệu', () => {
    expect(canTransitionJob('QUEUED', 'RUNNING')).toBe(true);
    expect(canTransitionJob('QUEUED', 'CANCELED')).toBe(true);
    expect(canTransitionJob('RUNNING', 'RETRYING')).toBe(true);
    expect(canTransitionJob('RETRYING', 'RUNNING')).toBe(true);
    expect(canTransitionJob('RUNNING', 'SUCCEEDED')).toBe(true);
  });

  it('không cho đi ngược hoặc ra khỏi trạng thái cuối', () => {
    expect(canTransitionJob('SUCCEEDED', 'RUNNING')).toBe(false);
    expect(canTransitionJob('FAILED', 'QUEUED')).toBe(false);
    expect(canTransitionJob('RUNNING', 'CANCELED')).toBe(false);
  });
});

describe('DTO', () => {
  it('repository chỉ nhận https', () => {
    const ok = createRepositorySchema.safeParse({ name: 'r', provider: 'github', remoteUrl: 'https://github.com/a/b.git' });
    const bad = createRepositorySchema.safeParse({ name: 'r', provider: 'github', remoteUrl: 'http://github.com/a/b.git' });
    expect(ok.success).toBe(true);
    expect(bad.success).toBe(false);
  });

  it('project cần templateId là uuid', () => {
    expect(createProjectSchema.safeParse({ name: 'p', templateId: 'x' }).success).toBe(false);
  });

  it('gameId: số nguyên dương 1–7 chữ số (dạng chuỗi), tuỳ chọn khi tạo', () => {
    const templateId = '0193aaaa-0000-7000-8000-000000000002';
    expect(createProjectSchema.safeParse({ name: 'p', templateId }).success).toBe(true);
    expect(createProjectSchema.parse({ name: 'p', templateId, gameId: ' 35 ' }).gameId).toBe('35');
    for (const bad of ['0', '012', 'abc', '12345678', '3.5', '']) expect(gameIdSchema.safeParse(bad).success, bad).toBe(false);
  });

  it('sửa project: gameId null = bỏ gắn game; body rỗng bị từ chối', () => {
    expect(updateProjectSchema.parse({ gameId: null })).toEqual({ gameId: null });
    expect(updateProjectSchema.safeParse({ gameId: '1044' }).success).toBe(true);
    expect(updateProjectSchema.safeParse({}).success).toBe(false);
  });

  it('kết quả kiểm GameId: true/false/null', () => {
    expect(gameIdCheckSchema.safeParse({ ok: true, gameId: '35', siteName: 'X', logoUrl: null }).success).toBe(true);
    expect(gameIdCheckSchema.safeParse({ ok: false, gameId: '9', reason: 'GAME_NOT_FOUND' }).success).toBe(true);
    expect(gameIdCheckSchema.safeParse({ ok: null, gameId: '9', reason: 'TIMEOUT' }).success).toBe(true);
    expect(gameIdCheckSchema.safeParse({ ok: true, gameId: '35' }).success).toBe(false);
  });

  it('payload job mang jobId, correlationId, requestedBy', () => {
    const r = jobPayloadSchemas.analyze.safeParse({
      jobId: '0193aaaa-0000-7000-8000-000000000001',
      correlationId: 'corr-12345',
      requestedBy: 'user-1',
      projectId: '0193aaaa-0000-7000-8000-000000000002',
      sourceCommitSha: 'abc1234',
    });
    expect(r.success).toBe(true);
  });

  it('query /slots: kind là danh sách cách nhau dấu phẩy, sai giá trị thì từ chối', () => {
    expect(slotsQuerySchema.parse({ kind: 'image, icon' })).toEqual({ kind: ['image', 'icon'] });
    expect(slotsQuerySchema.parse({})).toEqual({});
    expect(slotsQuerySchema.safeParse({ kind: 'image,font' }).success).toBe(false);
  });

  it('analysis cũ (base, chưa có assetMap) vẫn đọc được', () => {
    const r = projectAnalysisSchema.parse({ status: 'not_implemented', sourceCommitSha: 'abc1234', adapterKey: 'x', analyzedAt: '2026-12-01T00:00:00.000Z' });
    expect(r.assetMap).toBeNull();
    expect(r.warnings).toEqual([]);
  });

  it('tách action', () => {
    expect(splitAction('project:update')).toEqual({ code: 'project', verb: 'update' });
  });
});
