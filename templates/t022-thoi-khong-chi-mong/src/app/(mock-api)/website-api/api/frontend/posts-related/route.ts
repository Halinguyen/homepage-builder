import type { NextRequest } from "next/server";

import { findRelatedPosts } from "@/mocks/mock-db";
import { hubSuccess, readIntParam } from "@/mocks/mock-response";

/** Số bài liên quan mặc định của API thật. */
const DEFAULT_RELATED_LIMIT = 5;

/**
 * MOCK  GET /website-api/api/frontend/posts-related?game_id=&post_id=&limit=
 * SDK:  sdk.news.getRelatedPosts(postId, limit)
 */
export async function GET(request: NextRequest): Promise<Response> {
  const { searchParams } = request.nextUrl;
  const postId = readIntParam(searchParams, "post_id");
  const limit = readIntParam(searchParams, "limit") ?? DEFAULT_RELATED_LIMIT;
  return hubSuccess(postId === undefined ? [] : findRelatedPosts(postId, limit));
}
