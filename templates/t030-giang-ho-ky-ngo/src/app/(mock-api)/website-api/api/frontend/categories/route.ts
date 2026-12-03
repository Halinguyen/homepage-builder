import { MOCK_CATEGORIES } from "@/mocks/data/categories";
import { hubSuccess } from "@/mocks/mock-response";

/**
 * MOCK  GET /website-api/api/frontend/categories?game_id=
 * SDK:  sdk.news.getCategories()
 */
export async function GET(): Promise<Response> {
  return hubSuccess(MOCK_CATEGORIES);
}
