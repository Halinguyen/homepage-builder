"use client";

import {
  createGenerationResponseSchema,
  generationSchema,
  generationsPageSchema,
  type AiPreset,
  type CreateGenerationResponse,
  type GenerationDto,
} from "@wp/contracts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef } from "react";
import { apiGet, apiPost, ApiError } from "@/lib/api";
import { qk } from "../query-keys";

const POLL_MS = 1500;
const isDone = (g: GenerationDto | undefined) => g?.status === "SUCCEEDED" || g?.status === "FAILED";

/** Lịch sử sinh ảnh của một slot + hạn mức còn lại hôm nay (GET /assets/generations?assetKey=). */
export function useSlotGenerations(projectId: string, assetKey: string, enabled = true) {
  return useQuery({
    queryKey: qk.generations(projectId, assetKey),
    enabled,
    queryFn: async ({ signal }) =>
      generationsPageSchema.parse(
        await apiGet(`/api/v1/projects/${projectId}/assets/generations?assetKey=${encodeURIComponent(assetKey)}&limit=10`, signal),
      ),
    // URL ảnh ứng viên là presigned 1 giờ: làm mới trước khi hết hạn; còn generation đang chạy thì hỏi dày hơn.
    refetchInterval: (q) => {
      const d = q.state.data;
      if (!d) return false;
      if (d.items.some((g) => !isDone(g))) return POLL_MS * 2;
      return Math.max(60_000, new Date(d.urlsExpireAt).getTime() - Date.now() - 5 * 60_000);
    },
  });
}

/** Một generation: poll tới khi SUCCEEDED/FAILED (REST là nguồn trạng thái chuẩn). */
export function useGeneration(projectId: string, generationId: string | null) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: qk.generation(projectId, generationId ?? "none"),
    enabled: !!generationId,
    queryFn: async ({ signal }) => {
      const g = generationSchema.parse(await apiGet(`/api/v1/projects/${projectId}/assets/generations/${generationId}`, signal));
      if (isDone(g)) void qc.invalidateQueries({ queryKey: qk.generationsAll(projectId) });
      return g;
    },
    refetchInterval: (q) => (isDone(q.state.data) ? false : POLL_MS),
  });
}

export interface CreateGenerationVars {
  assetKey: string;
  prompt: string;
  preset: AiPreset;
  count: number;
}

/**
 * Tạo generation. `idempotencyKey` giữ nguyên khi gửi lại CÙNG nội dung (bấm hai lần, mạng chập chờn, lỗi 5xx) để server không sinh
 * và tính tiền hai lần; đổi nội dung hoặc đã tạo xong thì sinh khoá mới.
 */
export function useCreateGeneration(projectId: string) {
  const qc = useQueryClient();
  const pending = useRef<{ sig: string; key: string } | null>(null);
  return useMutation({
    mutationFn: async (v: CreateGenerationVars): Promise<CreateGenerationResponse> => {
      const sig = JSON.stringify(v);
      if (pending.current?.sig !== sig) pending.current = { sig, key: crypto.randomUUID() };
      try {
        const r = createGenerationResponseSchema.parse(
          await apiPost(`/api/v1/projects/${projectId}/assets/generations`, { ...v, idempotencyKey: pending.current.key }),
        );
        pending.current = null;
        return r;
      } catch (e) {
        // Lỗi nghiệp vụ (4xx) thì request đã bị từ chối hẳn: lần sau dùng khoá mới. Lỗi mạng/5xx thì giữ khoá để gửi lại an toàn.
        if (e instanceof ApiError && e.status >= 400 && e.status < 500) pending.current = null;
        throw e;
      }
    },
    onSettled: () => qc.invalidateQueries({ queryKey: qk.generationsAll(projectId) }),
  });
}
