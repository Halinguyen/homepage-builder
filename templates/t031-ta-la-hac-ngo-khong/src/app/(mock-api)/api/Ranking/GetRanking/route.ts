import type { NextRequest } from "next/server";

import {
  MOCK_RANKING_GUILD_ALL,
  MOCK_RANKING_USER_ALL,
  MOCK_RANKING_USER_AREA,
} from "@/mocks/data/ranking";
import { gameServicesSuccess, readIntParam } from "@/mocks/mock-response";

/**
 * MOCK  GET /api/Ranking/GetRanking?gameId=&mode=&scope=&limit=
 *   limit (tuỳ chọn) -> cắt bớt số dòng
 * SDK:  sdk.ranking.getRanking(mode, scope)
 *   mode=user  scope=all  -> BXH Server
 *   mode=guild scope=all  -> BXH Bang Hội
 *   mode=user  scope=area -> BXH TOP Cụm
 */
export async function GET(request: NextRequest): Promise<Response> {
  const { searchParams } = request.nextUrl;
  const mode = searchParams.get("mode");
  const scope = searchParams.get("scope");

  const limit = readIntParam(searchParams, "limit");

  let rows = MOCK_RANKING_USER_ALL;
  if (scope === "area") rows = MOCK_RANKING_USER_AREA;
  else if (mode === "guild") rows = MOCK_RANKING_GUILD_ALL;
  return gameServicesSuccess(limit === undefined ? rows : rows.slice(0, limit));
}
