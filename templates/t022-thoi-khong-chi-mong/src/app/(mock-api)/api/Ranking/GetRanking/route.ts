import type { NextRequest } from "next/server";

import {
  MOCK_RANKING_GUILD_ALL,
  MOCK_RANKING_USER_ALL,
  MOCK_RANKING_USER_AREA,
} from "@/mocks/data/ranking";
import { paginate } from "@/mocks/mock-db";
import { gameServicesSuccess, readIntParam } from "@/mocks/mock-response";

/**
 * MOCK  GET /api/Ranking/GetRanking?gameId=&mode=&scope=[&limit=&page=]
 * SDK:  sdk.ranking.getRanking(mode, scope, limit)
 *   mode "user"  + scope "all"  -> BXH Server
 *   mode "guild" + scope "all"  -> BXH Tông Môn
 *   mode "user"  + scope "area" -> BXH Top Cụm
 */
export async function GET(request: NextRequest): Promise<Response> {
  const { searchParams } = request.nextUrl;
  const mode = searchParams.get("mode");
  const scope = searchParams.get("scope");

  const rows =
    mode === "guild"
      ? MOCK_RANKING_GUILD_ALL
      : scope === "area"
        ? MOCK_RANKING_USER_AREA
        : MOCK_RANKING_USER_ALL;
  return gameServicesSuccess(
    paginate(rows, readIntParam(searchParams, "limit"), readIntParam(searchParams, "page")),
  );
}
