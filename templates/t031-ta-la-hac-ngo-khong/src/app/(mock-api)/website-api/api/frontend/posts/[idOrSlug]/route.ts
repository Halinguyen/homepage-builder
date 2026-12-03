import type { NextRequest } from "next/server";

import { findPostDetail } from "@/mocks/mock-db";
import { hubNotFound, hubSuccess } from "@/mocks/mock-response";

/**
 * MOCK  GET /website-api/api/frontend/posts/{slug}?game_id=&language_name=
 * SDK:  sdk.news.getPost(slug)
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ idOrSlug: string }> },
): Promise<Response> {
  const { idOrSlug } = await context.params;
  const post = findPostDetail(idOrSlug);
  return post ? hubSuccess(post) : hubNotFound("Post not found");
}
