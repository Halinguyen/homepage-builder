"use client";

import { jobSchema } from "@wp/contracts";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import { jobRefetchInterval } from "@/lib/poll";
import { qk } from "../query-keys";

/** Theo dõi một job: poll mỗi 1.5 giây tới trạng thái cuối. REST là nguồn trạng thái chuẩn (KIEN_TRUC 13.2). */
export function useJob(jobId: string | null | undefined) {
  return useQuery({
    queryKey: qk.job(jobId ?? "none"),
    enabled: !!jobId,
    queryFn: async ({ signal }) => jobSchema.parse(await apiGet(`/api/v1/jobs/${jobId}`, signal)),
    refetchInterval: (q) => jobRefetchInterval(q.state.data),
  });
}
