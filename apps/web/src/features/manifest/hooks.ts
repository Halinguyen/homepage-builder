"use client";

import { manifestVersionSchema, pageSchema, type ManifestVersionDto } from "@wp/contracts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, apiGet, apiPut } from "@/lib/api";
import { qk } from "../query-keys";

const manifestPage = pageSchema(manifestVersionSchema);

/** Manifest hiện tại; `null` nếu project chưa có version nào (API trả 404). */
export function useManifest(projectId: string) {
  return useQuery({
    queryKey: qk.manifest(projectId),
    queryFn: async ({ signal }): Promise<ManifestVersionDto | null> => {
      try {
        return manifestVersionSchema.parse(await apiGet(`/api/v1/projects/${projectId}/manifest`, signal));
      } catch (e) {
        if (e instanceof ApiError && e.status === 404) return null;
        throw e;
      }
    },
  });
}

export function useManifestHistory(projectId: string) {
  return useQuery({
    queryKey: qk.manifests(projectId),
    queryFn: async ({ signal }) => manifestPage.parse(await apiGet(`/api/v1/projects/${projectId}/manifests?limit=50`, signal)).items,
  });
}

export function useSaveManifest(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { expectedVersion: number; manifest: unknown }) =>
      manifestVersionSchema.parse(await apiPut(`/api/v1/projects/${projectId}/manifest`, input)),
    onSuccess: (saved) => {
      qc.setQueryData(qk.manifest(projectId), saved);
      // `/slots` hiển thị giá trị manifest hiện tại của từng slot
      void qc.invalidateQueries({ queryKey: qk.slotsAll(projectId) });
      return qc.invalidateQueries({ queryKey: qk.manifests(projectId) });
    },
  });
}
