"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";

import { API_LIMITS } from "@/config/api.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useScrollToOnReady } from "@/hooks/useScrollToOnReady";
import { useViewport } from "@/hooks/useViewport";
import { formatPostTime } from "@/lib/format";
import { sanitizeCmsHtml } from "@/lib/sanitize-html";
import { getSdk } from "@/lib/sdk-client";
import {
  buildNewsCategoryPath,
  buildNewsDetailPath,
  HOME_PATH,
} from "@/lib/urls";
import type { Post } from "@/lib/vtvlive-sdk/index";

/**
 * SECTION/NEWS/NewsDetailSection — trang chi tiết tin (bản gốc: `DetailPost`).
 * Route: /tin-tuc/{slug}
 *
 * Block (xếp dọc trên nền lặp, xem #section-news-detail trong scale-layout.css):
 *   - breadcrumb   : dải đỏ "Trang Chủ / {tên chuyên mục}"
 *   - post-content : tiêu đề đỏ (lấy từ trường `desc`), thời gian, nội dung HTML từ CMS
 *   - related-posts: "TIN KHÁC" — 3 tin khác cùng chuyên mục
 *
 * Luồng dữ liệu:
 *   1. sdk.news.getPost(slug)
 *   2. sdk.news.getPosts({ categoryId, limit: 100 }) -> bỏ bài đang xem, lấy 3 bài đầu
 *   3. Sau 1 giây tự cuộn xuống phần nội dung.
 *
 * Khác bản gốc: bản gốc nạp bài viết ở phía server; template nạp ở trình duyệt
 * (để dùng được mock) nên phần nội dung hiện ra sau khi tải xong.
 */

/** Phần tử mốc để tự cuộn tới. */
const SCROLL_ANCHOR_ID = "news-scroll-anchor";
const AUTO_SCROLL_DELAY_MS = 1000;

const CONTENT_BOX_CLASS = "bg-surface-post text-ink w-685 pc:w-1440 px-20 mx-auto";
const DIVIDER_CLASS = "border-t-[5px] border-line-soft";

export function NewsDetailSection() {
  const { slug } = useParams<{ slug: string }>();
  const { isDesktop } = useViewport();

  const { data: post } = useAsyncData(`news-detail:${slug}`, () =>
    getSdk().news.getPost(slug),
  );
  const { data: categoryPosts } = useAsyncData(
    post ? `news-posts:${post.categoryId}` : null,
    () =>
      getSdk().news.getPosts({
        categoryId: post?.categoryId,
        limit: API_LIMITS.postsPerCategory,
      }),
  );
  const relatedPosts = (categoryPosts ?? [])
    .filter((item) => item.slug !== slug)
    .slice(0, API_LIMITS.relatedPosts);

  const rawContent = post?.content ?? "";
  const contentHtml = useMemo(
    () => (rawContent ? sanitizeCmsHtml(rawContent) : ""),
    [rawContent],
  );

  useScrollToOnReady(
    SCROLL_ANCHOR_ID,
    AUTO_SCROLL_DELAY_MS,
    { block: "center", inline: "start" },
    `${slug}:${isDesktop ? "pc" : "mb"}`,
  );

  return (
    <section
      id="section-news-detail"
      data-section="news-detail"
      className="ck-content relative pb-40"
    >
      <div
        id={SCROLL_ANCHOR_ID}
        className="absolute top-490 pc:top-367 left-0 w-full h-144 bg-transparent -z-50"
      />
      <div>
        {/* ===== Block: breadcrumb ===== */}
        <div
          data-block="breadcrumb"
          className="bg-primary fs-20 leading-28 pc:fs-30 pc:leading-36 text-start px-32 h-80 flex items-center"
        >
          <Link href={HOME_PATH}>Trang Chủ</Link> /{" "}
          {post?.category && (
            <Link data-api-source="hub:categories" href={buildNewsCategoryPath(post.category.slug)}>
              {post.category.title}
            </Link>
          )}
        </div>
        <div className={DIVIDER_CLASS} />

        {/* ===== Block: post-content ===== */}
        <div data-block="post-content" className={CONTENT_BOX_CLASS}>
          {post && (
            <>
              <div className="pt-24 mb-12">
                <h3 data-api-source="hub:posts" className="line-clamp-3 pc:line-clamp-2 fs-24 leading-32 text-primary-active mb-4">
                  {post.desc}
                </h3>
                <span className="leading-32 text-muted fs-20">
                  <i data-api-source="hub:posts">{formatPostTime(post.createdAt)}</i>
                </span>
              </div>
              {/* Nội dung HTML từ CMS, đã làm sạch bằng sanitizeCmsHtml() */}
              <div data-api-source="hub:posts" dangerouslySetInnerHTML={{ __html: contentHtml }} />
            </>
          )}
        </div>

        {/* ===== Block: related-posts ===== */}
        <div data-block="related-posts" className={`${CONTENT_BOX_CLASS} mt-20`}>
          <h3 className="fs-30 leading-36 pt-20 pb-8 uppercase font-medium">TIN KHÁC</h3>
          <div className={DIVIDER_CLASS} />
          <div>
            {relatedPosts.map((item) => (
              <RelatedPostItem key={item.id} post={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Một dòng "tin khác": mô tả ngắn + thời gian (không có ảnh). */
function RelatedPostItem({ post }: { post: Post }) {
  return (
    <Link
      href={buildNewsDetailPath(post)}
      data-api-source="hub:posts"
      className="py-16 flex gap-x-20 pc:py-16 border-b border-line-soft"
    >
      <div className="flex flex-col justify-between">
        <p className="line-clamp-2 fs-20 leading-28 hover:text-primary duration-100">
          {post.desc ?? ""}
        </p>
        <span className="leading-32 text-muted fs-20">
          {formatPostTime(post.createdAt)}
        </span>
      </div>
    </Link>
  );
}
