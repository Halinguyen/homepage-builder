"use client";

import { hubGamesResponseSchema, type HubGameDto } from "@wp/contracts";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import { qk } from "../query-keys";

/**
 * Game tài khoản hiện tại được phép tạo website (GET /api/v1/hub/games, API hỏi VPlay Hub).
 * 503 = Hub chưa sẵn sàng (Hub chưa có endpoint danh sách game): không retry, form báo lỗi và vẫn cho tạo không gắn game.
 */
export function useHubGames(enabled = true) {
  return useQuery({
    queryKey: qk.hubGames,
    enabled,
    retry: false,
    staleTime: 30_000,
    queryFn: async ({ signal }): Promise<HubGameDto[]> => hubGamesResponseSchema.parse(await apiGet("/api/v1/hub/games", signal)).items,
  });
}
