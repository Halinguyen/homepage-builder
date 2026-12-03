import type { NextRequest } from "next/server";

import { MOCK_RANKING_ALL, MOCK_RANKING_AREA } from "@/mocks/data/ranking";
import { gameServicesSuccess, readIntParam } from "@/mocks/mock-response";

/**
 * MOCK  GET /api/Ranking/GetRanking?gameId=&mode=&scope=&limit=
 * SDK:  sdk.ranking.getRanking({ mode, scope, limit })
 *   scope = "all"  -> BXH toàn server
 *   scope = "area" -> BXH theo cụm
 *   limit          -> (tuỳ chọn) cắt bớt số dòng; SDK tự cắt nên thường không gửi
 * `mode` (user | guild) chưa được phân biệt: mock luôn trả BXH người chơi.
 */
export async function GET(request: NextRequest): Promise<Response> {
  const { searchParams } = request.nextUrl;
  const rows =
    searchParams.get("scope") === "area" ? MOCK_RANKING_AREA : MOCK_RANKING_ALL;
  const limit = readIntParam(searchParams, "limit");
  return gameServicesSuccess(limit === undefined ? rows : rows.slice(0, limit));
}
