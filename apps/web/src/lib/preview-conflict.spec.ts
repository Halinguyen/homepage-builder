import { describe, expect, it } from "vitest";
import { ApiError } from "./api";
import { previewInProgressMessage, previewInProgressOf } from "./preview-conflict";

const details = {
  reason: "PREVIEW_IN_PROGRESS",
  activeJob: { jobId: "j1", type: "preview", status: "RUNNING", statusUrl: "/api/v1/jobs/j1" },
  previewSessionId: "s1",
  manifestVersion: 3,
};

describe("previewInProgressOf", () => {
  it("nhận 409 preview đang chạy, lấy job + phiên", () => {
    expect(previewInProgressOf(new ApiError(409, "x", "CONFLICT", details))).toEqual({ jobId: "j1", previewSessionId: "s1", manifestVersion: 3 });
  });

  it("bỏ qua lỗi khác: 409 chung, status khác, không phải ApiError", () => {
    expect(previewInProgressOf(new ApiError(409, "chưa clone", "CONFLICT"))).toBeNull();
    expect(previewInProgressOf(new ApiError(409, "x", "CONFLICT", { activeJob: { jobId: "j1" } }))).toBeNull();
    expect(previewInProgressOf(new ApiError(500, "x", "INTERNAL", details))).toBeNull();
    expect(previewInProgressOf(new Error("x"))).toBeNull();
  });

  it("thông báo nói rõ preview đang chạy", () => {
    expect(previewInProgressMessage({ jobId: "j1", previewSessionId: "s1", manifestVersion: 3 })).toBe("Preview đang chạy (manifest v3), đang theo dõi bản đó");
    expect(previewInProgressMessage({ jobId: null, previewSessionId: null, manifestVersion: null })).toMatch(/^Preview đang chạy/);
  });
});
