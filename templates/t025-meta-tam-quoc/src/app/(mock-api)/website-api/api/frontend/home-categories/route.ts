import type { NextRequest } from "next/server";

import { findHomeCategories } from "@/mocks/mock-db";
import { hubSuccess, readIntParam } from "@/mocks/mock-response";

/** Số bài mỗi chuyên mục mặc định của API thật. */
const DEFAULT_POSTS_PER_CATEGORY = 5;

/**
 * MOCK  GET /website-api/api/frontend/home-categories?game_id=&limit=
 * SDK:  sdk.news.getHomeCategories(limit)
 */
export async function GET(request: NextRequest): Promise<Response> {
  const limit =
    readIntParam(request.nextUrl.searchParams, "limit") ??
    DEFAULT_POSTS_PER_CATEGORY;
  return hubSuccess(findHomeCategories(limit));
}
