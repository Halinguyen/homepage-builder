import { z } from "zod";
import { ApiError } from "./api";

/**
 * 409 của `POST /projects/:id/preview` khi project đã có preview đang chạy (`details.reason = PREVIEW_IN_PROGRESS`,
 * xem `docs/api/README.md`). Kèm job + phiên đang chạy để FE theo dõi tiếp thay vì báo lỗi chung.
 */
const previewInProgressSchema = z.object({
  reason: z.literal("PREVIEW_IN_PROGRESS"),
  activeJob: z.object({ jobId: z.string() }).nullable(),
  previewSessionId: z.string().nullable(),
  manifestVersion: z.number().nullable(),
});

export interface PreviewInProgress {
  jobId: string | null;
  previewSessionId: string | null;
  manifestVersion: number | null;
}

/** Lỗi là "preview đang chạy" thì trả job/phiên đang chạy, ngược lại `null`. */
export function previewInProgressOf(err: unknown): PreviewInProgress | null {
  if (!(err instanceof ApiError) || err.status !== 409) return null;
  const d = previewInProgressSchema.safeParse(err.details);
  if (!d.success) return null;
  return { jobId: d.data.activeJob?.jobId ?? null, previewSessionId: d.data.previewSessionId, manifestVersion: d.data.manifestVersion };
}

/** Thông báo cho người dùng khi bấm preview lúc đang có preview chạy. */
export function previewInProgressMessage(p: PreviewInProgress): string {
  return p.manifestVersion ? `Preview đang chạy (manifest v${p.manifestVersion}), đang theo dõi bản đó` : "Preview đang chạy, đang theo dõi bản đó";
}
