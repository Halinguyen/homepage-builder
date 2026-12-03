import type { NextRequest } from "next/server";

import { findPosts } from "@/mocks/mock-db";
import { hubSuccess, readIntParam } from "@/mocks/mock-response";

/**
 * MOCK  GET /website-api/api/frontend/posts?game_id=&limit=&page=&category_id=
 * SDK:  sdk.news.getPosts({ categoryId, limit })
 * API thật bắt buộc có `category_id` (thiếu sẽ trả 422) và trả bài theo ngày, mới nhất trước
 * (không đưa bài HOT lên đầu; việc đó do SDK làm khi `hotFirst` bật).
 */
export async function GET(request: NextRequest): Promise<Response> {
  const { searchParams } = request.nextUrl;
  const categoryId = readIntParam(searchParams, "category_id");
  if (categoryId === undefined) {
    return Response.json(
      {
        success: false,
        messages: "The category id field is required.",
        statusCode: 422,
        data: null,
      },
      { status: 422 },
    );
  }
  return hubSuccess(
    findPosts(
      categoryId,
      readIntParam(searchParams, "limit"),
      readIntParam(searchParams, "page"),
    ),
  );
}
