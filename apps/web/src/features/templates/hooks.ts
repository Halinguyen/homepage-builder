"use client";

import { pageSchema, templateCapabilitiesSchema, templateSchema } from "@wp/contracts";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import { qk } from "../query-keys";

const templatePage = pageSchema(templateSchema);

export function useTemplates() {
  return useQuery({
    queryKey: qk.templates,
    queryFn: async ({ signal }) => templatePage.parse(await apiGet("/api/v1/templates?limit=100", signal)).items,
  });
}

/** Token/slot/key template hỗ trợ (lấy từ adapter trong build API). Ít đổi nên giữ lâu. */
export function useTemplateCapabilities(templateId: string | undefined) {
  return useQuery({
    queryKey: qk.templateCapabilities(templateId ?? ""),
    enabled: !!templateId,
    staleTime: 10 * 60_000,
    queryFn: async ({ signal }) => templateCapabilitiesSchema.parse(await apiGet(`/api/v1/templates/${templateId}/capabilities`, signal)),
  });
}
