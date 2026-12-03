import type { NextRequest } from "next/server";

import { MOCK_RANKINGS } from "@/mocks/data/ranking";
import { gameServicesSuccess } from "@/mocks/mock-response";
import type { RankingScope } from "@/lib/vtvlive-sdk/index";

const isRankingScope = (value: string | null): value is RankingScope =>
  value === "all" || value === "area" || value === "hero";

/**
 * MOCK  GET /api/Ranking/GetRanking?gameId=&mode=&scope=
 * Hàm:  sdk.ranking.getRanking({ mode, scope })
 *   scope = "all" | "area" | "hero" (giá trị khác => coi như "all")
 */
export async function GET(request: NextRequest): Promise<Response> {
  const scope = request.nextUrl.searchParams.get("scope");
  return gameServicesSuccess(MOCK_RANKINGS[isRankingScope(scope) ? scope : "all"]);
}
