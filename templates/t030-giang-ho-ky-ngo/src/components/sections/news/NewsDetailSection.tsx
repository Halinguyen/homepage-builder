"use client";

import Link from "next/link";
import { use, useEffect, useMemo } from "react";

import { API_LIMITS } from "@/config/api.config";
import { PAGE_META } from "@/config/site.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useScrollToOnReady } from "@/hooks/useScrollToOnReady";
import { formatDate } from "@/lib/format";
import { sanitizeCmsHtml } from "@/lib/sanitize-html";
import { getSdk } from "@/lib/sdk-client";
import {
  buildNewsCategoryPath,
  buildNewsDetailPath,
  HOME_PATH,
  NEWS_LIST_PATH,
} from "@/lib/urls";
import type { Post, PostDetail } from "@/lib/vtvlive-sdk/index";

import { buildNewsSectionId, NewsContentShell } from "./NewsContentShell";

/**
 * SECTION/NEWS/NewsDetailSection — trang chi tiết tin (bản gốc: `Pages/NewsDetail.cshtml`).
 * Route: /tin-tuc/{slug}  (thiếu slug thì ID nằm ở vị trí slug)
 *
 * Block:
 *   - breadcrumb   : icon Trang chủ > tên chuyên mục > tiêu đề bài
 *   - post-content : tiêu đề + nội dung HTML từ CMS (tự cuộn khi dài)
 *   - related-posts: "Tin Khác" — bài liên quan + các bài cùng chuyên mục
 *
 * Luồng dữ liệu:
 *   1. sdk.news.getCategories()         (không chặn; chỉ để lấy tên/slug chuyên mục)
 *   2. sdk.news.getPost(slug) + sdk.news.getRelatedPosts(post.id, 5) -> bài viết + 5 bài liên quan
 *   3. sdk.news.getPosts({ categoryId, limit: 100 }) -> gộp thêm bài cùng chuyên mục
 *   4. Nạp xong (kể cả lỗi): tự cuộn xuống khung nội dung, đổi title trình duyệt.
 */

const SECTION_ID = buildNewsSectionId("news-detail");
/** Số bài liên quan lấy từ API. */
const RELATED_POSTS_LIMIT = 5;

const MESSAGE_CLASS = "p-[40px] text-center";
const DEFAULT_CATEGORY_LABEL = "TIN TỨC";

const BREADCRUMB_LINK_CLASS =
  "font-medium text-[#401e11] hover:transform-none hover:text-crimson hover:filter-none";
/** Mũi tên ngăn cách breadcrumb (ảnh nền, không có chữ). */
const BREADCRUMB_ARROW_CLASS =
  "mx-5 inline-block h-24 w-21 bg-[url(/assets/images/news/icon-breadcrumb-arrow.png)] bg-contain bg-center bg-no-repeat";

interface NewsDetailSectionProps {
  /** Tham số route: `slug` bài viết. */
  params: Promise<{ slug: string }>;
}

/** Nạp bài viết và danh sách "Tin Khác" (bài liên quan + bài cùng chuyên mục, không trùng). */
async function loadPostWithRelated(slug: string): Promise<PostDetail | null> {
  const sdk = getSdk();
  const post = await sdk.news.getPost(slug);
  if (!post) return null;

  const related = await sdk.news.getRelatedPosts(post.id, RELATED_POSTS_LIMIT);
  const detail: PostDetail = { post, related };
  if (!post.categoryId) return detail;

  try {
    const categoryPosts = await sdk.news.getPosts({
      categoryId: post.categoryId,
      limit: API_LIMITS.newsDetailMoreRelated,
    });
    const knownIds = new Set([post.id, ...related.map((item) => item.id)]);
    const extraPosts = categoryPosts.filter((item) => !knownIds.has(item.id));
    return { post, related: [...related, ...extraPosts] };
  } catch (error: unknown) {
    console.warn("Could not load more related posts:", error);
    return detail;
  }
}

export function NewsDetailSection({ params }: NewsDetailSectionProps) {
  const { slug } = use(params);

  const { data: categories } = useAsyncData("news-categories", () =>
    getSdk().news.getCategories(),
  );
  const detailState = useAsyncData(`news-detail:${slug}`, () =>
    loadPostWithRelated(slug),
  );
  const post = detailState.data?.post ?? null;
  const relatedPosts = detailState.data?.related ?? [];
  const isLoading = detailState.status === "loading";

  useScrollToOnReady(SECTION_ID, !isLoading);

  // Đổi title trình duyệt theo bài viết.
  useEffect(() => {
    if (!post) return;
    document.title =
      post.metaTitle || `${post.title}${PAGE_META.newsDetail.titleSuffix}`;
  }, [post]);

  const rawContent = post?.content ?? "";
  const contentHtml = useMemo(
    () => (rawContent ? sanitizeCmsHtml(rawContent) : ""),
    [rawContent],
  );

  // Link và tên chuyên mục trên breadcrumb.
  const category = categories?.find((item) => item.id === post?.categoryId);
  const categoryHref = post?.categoryId
    ? buildNewsCategoryPath(category?.slug || post.categoryId)
    : NEWS_LIST_PATH;
  const categoryLabel = category?.title ?? DEFAULT_CATEGORY_LABEL;

  return (
    <NewsContentShell name="news-detail" title="Tin tức">
      <div className="w-full pt-50 pb-30 pl-70 mb:pt-50 mb:pr-20 mb:pb-0 mb:pl-30">
        {/* ===== Block: breadcrumb ===== */}
        <div
          data-block="breadcrumb"
          className="mb-30 border-b-[2px] border-[#999] pb-10"
        >
          <div className="fs-24 flex items-center gap-15 text-[#333] mb:fs-27">
            <Link href={HOME_PATH} className={BREADCRUMB_LINK_CLASS}>
              <img
                src="/assets/images/news/icon-home.png"
                alt="Trang chủ"
                className="inline w-52 align-baseline mb:w-50"
              />
            </Link>
            <span aria-hidden="true" className={BREADCRUMB_ARROW_CLASS} />
            <Link data-api-source="hub:categories" href={categoryHref} className={BREADCRUMB_LINK_CLASS}>
              {categoryLabel}
            </Link>
            <span aria-hidden="true" className={BREADCRUMB_ARROW_CLASS} />
            <span data-api-source="hub:posts" className="text-[#666]">{post?.title ?? "Chi tiết"}</span>
          </div>
        </div>

        {isLoading && (
          <div className={MESSAGE_CLASS}>
            <p>Đang tải bài viết...</p>
          </div>
        )}

        {!isLoading && !post && (
          <div className={MESSAGE_CLASS}>
            <p>Không tìm thấy bài viết hoặc đã xảy ra lỗi.</p>
            <Link href={NEWS_LIST_PATH} className="text-[#0000ee]">
              Quay lại danh sách tin tức
            </Link>
          </div>
        )}

        {post && (
          <div>
            {/* ===== Block: post-content ===== */}
            <h2 data-api-source="hub:posts" className="fs-33 mb-30 leading-[1.2] font-normal text-[#5d2b21] uppercase mb:fs-38">
              {post.title}
            </h2>
            {/*
              Nội dung HTML từ CMS, đã làm sạch bằng sanitizeCmsHtml().
              `cms-content ck-content`: style trong src/styles/cms-content.css.
              Ảnh trong bài: co theo khung và canh giữa; link hiển thị trong dòng.
            */}
            <div
              data-block="post-content"
              data-api-source="hub:posts"
              className="cms-content ck-content scrollbar-news fs-18 max-h-1030 overflow-y-auto pr-15 leading-[1.6] text-[#333] mb:fs-31 mb:max-h-1650 [&_a]:inline [&_img]:mx-auto [&_img]:block [&_img]:h-auto [&_img]:max-w-full [&_p]:mb-15"
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />

            {/* ===== Block: related-posts ===== */}
            <RelatedPosts posts={relatedPosts} />
          </div>
        )}
      </div>
    </NewsContentShell>
  );
}

/** BLOCK/related-posts — danh sách "Tin Khác" (bản gốc: `.news-detail-others`). */
function RelatedPosts({ posts }: { posts: Post[] }) {
  return (
    <div data-block="related-posts" className="mt-10 pt-10 mb:mt-20 mb:p-0">
      <h3 className="fs-26 font-bold text-[#723c34] mb:fs-32 mb:mb-10">Tin Khác</h3>
      <ul className="scrollbar-news max-h-301 overflow-y-auto pr-12 mb:max-h-434">
        {posts.length === 0 && (
          <li>
            <p>Không có bài viết liên quan</p>
          </li>
        )}
        {posts.map((post) => (
          <li
            key={post.id}
            className="relative flex flex-col gap-5 bg-[url(/assets/images/common/line-news.png)] bg-size-[--spacing(1047)_--spacing(3)] bg-bottom bg-no-repeat py-10 pl-20 before:absolute before:top-15 before:left-0 before:fs-24 before:text-[#333] before:content-['•'] last:bg-none"
          >
            <Link
              data-api-source="hub:posts"
              href={buildNewsDetailPath(post)}
              className="fs-22 leading-[1.3] font-medium text-[#333] hover:transform-none hover:text-crimson hover:filter-none mb:fs-32"
            >
              {post.title}
            </Link>
            <span data-api-source="hub:posts" className="fs-16 text-[#777] mb:fs-25">
              {formatDate(post.publishedAt || post.createdAt)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
