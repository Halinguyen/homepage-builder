"use client";

import { asyncCommandResponseSchema, deploymentSchema, pageSchema } from "@wp/contracts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api";
import { qk } from "../query-keys";

const deploymentPage = pageSchema(deploymentSchema);

export function useDeployments(projectId: string) {
  return useQuery({
    queryKey: qk.deployments(projectId),
    queryFn: async ({ signal }) => deploymentPage.parse(await apiGet(`/api/v1/projects/${projectId}/deployments?limit=20`, signal)).items,
  });
}

export function useCreateDeployment(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (manifestVersion: number) =>
      asyncCommandResponseSchema.parse(await apiPost(`/api/v1/projects/${projectId}/deployments`, { manifestVersion })),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.deployments(projectId) }),
  });
}

export function useRollback(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { deploymentId?: string } = {}) =>
      asyncCommandResponseSchema.parse(await apiPost(`/api/v1/projects/${projectId}/rollback`, input)),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.deployments(projectId) }),
  });
}
