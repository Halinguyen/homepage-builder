import type { AuthUser, JobDto } from "@wp/contracts";
import { describe, expect, it, vi } from "vitest";
import { ApiError, parseApiError } from "./api";
import { composeManifest, initialManifest } from "./manifest-client";
import { can, canAction, matchRoute, resolvePagePermission } from "./permission/check";
import { isJobTerminal, jobRefetchInterval, pollJob } from "./poll";

const user = (actions: Record<string, Record<string, boolean>>): AuthUser => ({
  id: "u1",
  email: "a@b.c",
  name: "A",
  permissions: Object.entries(actions).map(([code, a]) => ({ code, actions: a })),
});

const job = (status: JobDto["status"], progress = 0): JobDto => ({
  id: "0193aaaa-0000-7000-8000-000000000001",
  projectId: null,
  type: "preview",
  status,
  progress,
  errorCode: null,
  errorMessage: null,
  startedAt: null,
  finishedAt: null,
  createdAt: new Date().toISOString(),
});

describe("permission", () => {
  it("can / canAction chỉ true khi IAM cấp đúng action", () => {
    const u = user({ project: { view: true, update: false } });
    expect(can(u, "project", "view")).toBe(true);
    expect(can(u, "project", "update")).toBe(false);
    expect(canAction(u, "project:view")).toBe(true);
    expect(canAction(u, "project:deploy")).toBe(false);
    expect(canAction(u, "repository:view")).toBe(false);
  });

  it("khớp route có tham số", () => {
    expect(matchRoute("/editor/abc/content")).toBe("/editor/[projectId]/content");
    expect(matchRoute("/dashboard/projects/")).toBe("/dashboard/projects");
    expect(matchRoute("/khong/co")).toBeNull();
  });

  it("chặn trang khi thiếu view và dựng action của trang", () => {
    expect(resolvePagePermission(user({}), "/dashboard/projects").allowed).toBe(false);
    const r = resolvePagePermission(user({ project: { view: true, preview: true } }), "/editor/p1/content");
    expect(r.allowed).toBe(true);
    expect(r.actions).toMatchObject({ view: true, update: false, preview: true, deploy: false });
  });

  it("route không có trong map chỉ cần đăng nhập", () => {
    expect(resolvePagePermission(user({}), "/").allowed).toBe(true);
  });
});

describe("parseApiError", () => {
  it("đọc dạng lỗi chuẩn", () => {
    const e = parseApiError(409, { error: { code: "VERSION_CONFLICT", message: "Đã đổi", requestId: "r1" } });
    expect(e).toBeInstanceOf(ApiError);
    expect(e).toMatchObject({ status: 409, code: "VERSION_CONFLICT", message: "Đã đổi", requestId: "r1" });
  });

  it("đọc dạng mặc định của Nest (message là mảng)", () => {
    expect(parseApiError(400, { message: ["tên bắt buộc", "x"] }).message).toBe("tên bắt buộc");
  });

  it("403 và 503 luôn có thông báo cố định, tách nhau", () => {
    expect(parseApiError(403, { error: { code: "FORBIDDEN", message: "Thiếu quyền project:update" } }).message).toBe("Không có quyền");
    expect(parseApiError(503, {}).message).toMatch(/tạm thời/);
  });

  it("thân không phải JSON vẫn có thông báo", () => {
    expect(parseApiError(500, null, "Internal Server Error").message).toBe("Internal Server Error");
  });

  it("giữ details của MANIFEST_INVALID", () => {
    const problems = [{ path: "assets", message: "sai" }];
    const e = parseApiError(422, { error: { code: "MANIFEST_INVALID", message: "x", details: { problems } } });
    expect(e.details).toEqual({ problems });
  });
});

describe("poll job", () => {
  it("nhận biết trạng thái cuối", () => {
    expect(isJobTerminal("SUCCEEDED")).toBe(true);
    expect(isJobTerminal("FAILED")).toBe(true);
    expect(isJobTerminal("RUNNING")).toBe(false);
    expect(isJobTerminal(undefined)).toBe(false);
  });

  it("refetchInterval dừng ở trạng thái cuối", () => {
    expect(jobRefetchInterval(job("RUNNING"))).toBe(1500);
    expect(jobRefetchInterval(undefined)).toBe(1500);
    expect(jobRefetchInterval(job("CANCELED"))).toBe(false);
  });

  it("poll tới khi xong, báo từng lần cập nhật", async () => {
    const seq = [job("QUEUED"), job("RUNNING", 50), job("SUCCEEDED", 100)];
    const fetchJob = vi.fn(async () => seq.shift() as JobDto);
    const onUpdate = vi.fn();
    const sleep = vi.fn(async () => {});
    const last = await pollJob(fetchJob, { onUpdate, sleep, intervalMs: 1500 });
    expect(last.status).toBe("SUCCEEDED");
    expect(fetchJob).toHaveBeenCalledTimes(3);
    expect(onUpdate).toHaveBeenCalledTimes(3);
    expect(sleep).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledWith(1500);
  });

  it("dừng khi bị huỷ", async () => {
    const ac = new AbortController();
    ac.abort();
    await expect(pollJob(async () => job("RUNNING"), { signal: ac.signal, sleep: async () => {} })).rejects.toThrow();
  });

  it("không lặp vô hạn", async () => {
    await expect(pollJob(async () => job("RUNNING"), { sleep: async () => {}, maxAttempts: 3 })).rejects.toThrow(/Hết thời gian/);
  });
});

describe("manifest client", () => {
  const base = initialManifest({ projectId: "p1", repositoryId: "r1", commitSha: "abc1234" });

  it("manifest khởi tạo hợp lệ theo @wp/manifest", () => {
    expect(composeManifest(base, {}).ok).toBe(true);
  });

  it("ghép phần nháp rồi validate", () => {
    const r = composeManifest(base, { content: '{"home.title":{"value":"Xin chào"}}' });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.manifest.content["home.title"]?.value).toBe("Xin chào");
  });

  it("báo lỗi cú pháp JSON theo phần", () => {
    const r = composeManifest(base, { theme: "{ hỏng" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.problems[0]?.path).toBe("theme");
  });

  it("áp chính sách CSS (chạy được ở client nhờ shim Buffer)", () => {
    const r = composeManifest(base, { styles: JSON.stringify({ customCss: "@import url(https://evil.test/x.css);" }) });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.problems.some((p) => p.path === "styles.customCss")).toBe(true);
  });
});
