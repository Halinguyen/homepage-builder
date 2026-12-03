import type { NextRequest } from "next/server";

import { findPosts } from "@/mocks/mock-db";
import { hubSuccess, readIntParam } from "@/mocks/mock-response";

/**
 * MOCK  GET /website-api/api/frontend/posts?game_id=&limit=&page=&category_id=
 * SDK:  sdk.news.getPosts({ categoryId, limit, hotFirst })
 */
export async function GET(request: NextRequest): Promise<Response> {
  const { searchParams } = request.nextUrl;
  const categoryId = readIntParam(searchParams, "category_id");
  const limit = readIntParam(searchParams, "limit");
  return hubSuccess(findPosts(categoryId, limit, readIntParam(searchParams, "page")));
}
