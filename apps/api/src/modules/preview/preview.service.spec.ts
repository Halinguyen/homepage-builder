import { ErrorCodes } from '@wp/contracts';
import { describe, expect, it, vi } from 'vitest';
import { AppError } from '../../common/errors.js';
import { previewSessionIdOf } from '../jobs/jobs.service.js';
import { PREVIEW_IN_PROGRESS, PreviewService, previewInProgress } from './preview.service.js';

const PID = '0193aaaa-0000-7000-8000-0000000000a1';
const JOB = '0193aaaa-0000-7000-8000-0000000000b1';
const SID = '0193aaaa-0000-7000-8000-0000000000c1';

const activeJob = { id: JOB, jobType: 'preview', status: 'RUNNING', payload: { jobId: JOB, projectId: PID, manifestVersion: 3, previewSessionId: SID } };

describe('previewInProgress', () => {
  it('409 CONFLICT kèm job và phiên đang chạy', () => {
    const err = previewInProgress(activeJob);
    expect(err).toBeInstanceOf(AppError);
    expect(err.getStatus()).toBe(409);
    expect(err.code).toBe(ErrorCodes.Conflict);
    expect(err.message).toContain('Preview đang chạy');
    expect(err.details).toEqual({
      reason: PREVIEW_IN_PROGRESS,
      activeJob: { jobId: JOB, type: 'preview', status: 'RUNNING', statusUrl: `/api/v1/jobs/${JOB}` },
      previewSessionId: SID,
      manifestVersion: 3,
    });
  });

  it('không đọc được job đang chạy vẫn trả đúng reason', () => {
    expect(previewInProgress(null).details).toMatchObject({ reason: PREVIEW_IN_PROGRESS, activeJob: null, previewSessionId: null });
  });
});

describe('previewSessionIdOf', () => {
  it('chỉ đọc từ job preview có payload hợp lệ', () => {
    expect(previewSessionIdOf(activeJob)).toBe(SID);
    expect(previewSessionIdOf({ jobType: 'deploy', payload: { previewSessionId: SID } })).toBeNull();
    expect(previewSessionIdOf({ jobType: 'preview', payload: null })).toBeNull();
    expect(previewSessionIdOf({ jobType: 'preview', payload: [SID] })).toBeNull();
  });
});

describe('PreviewService.start', () => {
  const setup = (active: typeof activeJob | null, dispatchError?: unknown) => {
    const tx = { previewSession: { create: vi.fn(async () => ({ id: SID })) } };
    const db = {
      projectManifest: { findUnique: vi.fn(async () => ({ id: 'm' })) },
      $transaction: vi.fn(async (fn: (t: typeof tx) => unknown) => fn(tx)),
    };
    const projects = { mustFind: vi.fn(async () => ({ id: PID, sourceCommitSha: 'a'.repeat(40) })) };
    const projectsRepo = { lock: vi.fn(async () => undefined) };
    const jobs = {
      findActive: vi.fn(async () => active),
      dispatch: vi.fn(async () => {
        if (dispatchError) throw dispatchError;
        return { jobId: JOB, status: 'QUEUED' as const, statusUrl: `/api/v1/jobs/${JOB}` };
      }),
    };
    const audit = { record: vi.fn(async () => undefined) };
    const svc = new PreviewService(db as never, projects as never, projectsRepo as never, jobs as never, audit as never);
    return { svc, tx, db, jobs, projectsRepo, audit };
  };

  it('không có preview đang chạy: khoá project, tạo phiên + job trong cùng transaction', async () => {
    const { svc, tx, jobs, projectsRepo, audit } = setup(null);
    await expect(svc.start(PID, 3, 'u1')).resolves.toEqual({ jobId: JOB, status: 'QUEUED', statusUrl: `/api/v1/jobs/${JOB}`, previewSessionId: SID });
    expect(projectsRepo.lock).toHaveBeenCalledWith(tx, PID);
    expect(jobs.dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: 'preview', projectId: PID, tx }));
    expect(audit.record).toHaveBeenCalledWith(expect.objectContaining({ action: 'preview.requested' }), tx);
  });

  it('bấm trùng: 409 kèm job đang chạy, không tạo phiên, không tạo job', async () => {
    const { svc, tx, jobs } = setup(activeJob);
    const err = await svc.start(PID, 4, 'u1').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).getStatus()).toBe(409);
    expect((err as AppError).details).toMatchObject({ reason: PREVIEW_IN_PROGRESS, previewSessionId: SID, activeJob: { jobId: JOB } });
    expect(tx.previewSession.create).not.toHaveBeenCalled();
    expect(jobs.dispatch).not.toHaveBeenCalled();
  });

  it('unique index chặn (request đua nhau): đổi 409 chung thành 409 preview đang chạy', async () => {
    const { svc, jobs } = setup(null, new AppError(ErrorCodes.Conflict, 409, 'Đang có việc cùng loại'));
    jobs.findActive.mockResolvedValueOnce(null).mockResolvedValueOnce(activeJob);
    const err = await svc.start(PID, 3, 'u1').catch((e: unknown) => e);
    expect((err as AppError).details).toMatchObject({ reason: PREVIEW_IN_PROGRESS, activeJob: { jobId: JOB } });
  });
});
