"use client";

import { asyncCommandResponseSchema, previewSessionSchema, type PreviewSessionDto } from "@wp/contracts";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { JOB_POLL_INTERVAL_MS } from "@/lib/poll";
import { qk } from "../query-keys";

/**
 * GIẢ ĐỊNH về API: ngoài `{jobId,status,statusUrl}`, phản hồi 202 của POST preview kèm
 * `previewSessionId` (contract chưa có trường này). Có thì FE theo dõi session để lấy `previewUrl`.
 */
const previewStartSchema = asyncCommandResponseSchema.extend({ previewSessionId: z.uuid().optional() });
export type PreviewStart = z.infer<typeof previewStartSchema>;

export function useStartPreview(projectId: string) {
  return useMutation({
    mutationFn: async (manifestVersion: number): Promise<PreviewStart> =>
      previewStartSchema.parse(await apiPost(`/api/v1/projects/${projectId}/preview`, { manifestVersion })),
  });
}

const PREVIEW_DONE: PreviewSessionDto["status"][] = ["READY", "FAILED", "STOPPED", "EXPIRED"];

export function usePreviewSession(projectId: string, sessionId: string | null | undefined) {
  return useQuery({
    queryKey: qk.previewSession(projectId, sessionId ?? "none"),
    enabled: !!sessionId,
    queryFn: async ({ signal }) =>
      previewSessionSchema.parse(await apiGet(`/api/v1/projects/${projectId}/preview-sessions/${sessionId}`, signal)),
    refetchInterval: (q) => (q.state.data && PREVIEW_DONE.includes(q.state.data.status) ? false : JOB_POLL_INTERVAL_MS),
  });
}

export function useStopPreview(projectId: string) {
  return useMutation({
    mutationFn: (sessionId: string) => apiDelete(`/api/v1/projects/${projectId}/preview-sessions/${sessionId}`),
  });
}
