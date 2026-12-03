"use client";

import { pageSchema, repositorySchema, type CreateRepositoryInput } from "@wp/contracts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api";
import { qk } from "../query-keys";

const repositoryPage = pageSchema(repositorySchema);

export function useRepositories() {
  return useQuery({
    queryKey: qk.repositories,
    queryFn: async ({ signal }) => repositoryPage.parse(await apiGet("/api/v1/repositories?limit=100", signal)).items,
  });
}

export function useCreateRepository() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateRepositoryInput) => repositorySchema.parse(await apiPost("/api/v1/repositories", input)),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.repositories }),
  });
}
