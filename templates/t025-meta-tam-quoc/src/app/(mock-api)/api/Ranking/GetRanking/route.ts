import type { NextRequest } from "next/server";

import { MOCK_RANKING_ALL, MOCK_RANKING_AREA } from "@/mocks/data/ranking";
import { paginate } from "@/mocks/mock-db";
import { gameServicesSuccess, readIntParam } from "@/mocks/mock-response";

/**
 * MOCK  GET /api/Ranking/GetRanking?gameId=&mode=&scope=[&limit=&page=]
 * SDK:  sdk.ranking.getRanking(mode, scope, limit)
 *   scope = "all"  -> BXH toàn server
 *   scope = "area" -> BXH theo cụm
 */
export async function GET(request: NextRequest): Promise<Response> {
  const { searchParams } = request.nextUrl;
  const rows = searchParams.get("scope") === "area" ? MOCK_RANKING_AREA : MOCK_RANKING_ALL;
  return gameServicesSuccess(
    paginate(rows, readIntParam(searchParams, "limit"), readIntParam(searchParams, "page")),
  );
}
