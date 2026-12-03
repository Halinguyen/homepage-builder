"use client";

import {
  asyncCommandResponseSchema,
  pageSchema,
  projectSchema,
  type AsyncCommandResponse,
  type CreateProjectInput,
  type ProjectDto,
} from "@wp/contracts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api";
import { qk } from "../query-keys";

const projectPage = pageSchema(projectSchema);

export function useProjects() {
  return useQuery({
    queryKey: qk.projects,
    queryFn: async ({ signal }) => projectPage.parse(await apiGet("/api/v1/projects?limit=100", signal)).items,
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: qk.project(id),
    queryFn: async ({ signal }) => projectSchema.parse(await apiGet(`/api/v1/projects/${id}`, signal)),
    // Project đang clone/analyze: tự làm mới tới khi xong.
    refetchInterval: (q) => (q.state.data && ["CLONING", "ANALYZING"].includes(q.state.data.status) ? 2000 : false),
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateProjectInput): Promise<ProjectDto> => projectSchema.parse(await apiPost("/api/v1/projects", input)),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.projects }),
  });
}

export function useCloneProject(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (): Promise<AsyncCommandResponse> =>
      asyncCommandResponseSchema.parse(await apiPost(`/api/v1/projects/${projectId}/clone`)),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.project(projectId) }),
  });
}
