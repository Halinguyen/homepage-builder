"use client";

import { ErrorCodes, projectSlotsResponseSchema, type ProjectSlotsResponse, type SlotKind } from "@wp/contracts";
import { useQuery } from "@tanstack/react-query";
import { apiGet, isApiError } from "@/lib/api";
import { qk } from "../query-keys";

export interface SlotsFilter {
  page?: string;
  kinds?: SlotKind[];
}

/** Chưa có kết quả nhận diện (API 409 ANALYSIS_NOT_READY): hiển thị trạng thái thay vì lỗi. */
export interface SlotsNotReady {
  notReady: true;
  projectStatus: string | null;
  analysisStatus: string | null;
  warnings: string[];
}

export type SlotsData = ({ notReady: false } & ProjectSlotsResponse) | SlotsNotReady;

const ANALYZING = ["CLONING", "ANALYZING"];

/**
 * Slot asset của project, gom theo trang -> section (GET /api/v1/projects/:id/slots).
 * URL ảnh là presigned, sống 1 giờ: làm mới trước khi hết hạn. Trình duyệt tự gửi If-None-Match (API trả ETag).
 */
export function useProjectSlots(projectId: string, filter: SlotsFilter = {}) {
  const kind = filter.kinds?.length ? [...filter.kinds].sort().join(",") : undefined;
  const params = new URLSearchParams();
  if (filter.page) params.set("page", filter.page);
  if (kind) params.set("kind", kind);
  const qs = params.size ? `?${params.toString()}` : "";

  return useQuery({
    queryKey: qk.slots(projectId, { page: filter.page, kind }),
    queryFn: async ({ signal }): Promise<SlotsData> => {
      try {
        const body = projectSlotsResponseSchema.parse(await apiGet(`/api/v1/projects/${projectId}/slots${qs}`, signal));
        return { notReady: false, ...body };
      } catch (e) {
        if (isApiError(e, ErrorCodes.AnalysisNotReady)) {
          const d = (e.details ?? {}) as Partial<Omit<SlotsNotReady, "notReady">>;
          return { notReady: true, projectStatus: d.projectStatus ?? null, analysisStatus: d.analysisStatus ?? null, warnings: d.warnings ?? [] };
        }
        throw e;
      }
    },
    // Đang clone/analyze: hỏi lại tới khi có kết quả. Có kết quả: làm mới 5 phút trước khi URL ảnh hết hạn.
    refetchInterval: (q) => {
      const d = q.state.data;
      if (!d) return false;
      if (d.notReady) return d.projectStatus && ANALYZING.includes(d.projectStatus) ? 3000 : false;
      return Math.max(60_000, new Date(d.urlsExpireAt).getTime() - Date.now() - 5 * 60_000);
    },
  });
}
