"use client";

import Link from "next/link";
import { use, useMemo } from "react";

import { API_LIMITS, IS_RELATED_POSTS_ENABLED } from "@/config/api.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { sanitizeCmsHtml } from "@/lib/sanitize-html";
import { getSdk } from "@/lib/sdk-client";
import {
  buildNewsCategoryPath,
  buildNewsDetailPath,
  HOME_PATH,
  NEWS_LIST_PATH,
} from "@/lib/urls";
import type { Post } from "@/lib/vtvlive-sdk/index";

import { NewsContentShell } from "./NewsContentShell";

/**
 * SECTION/NEWS/NewsDetailSection — trang chi tiết tin (bản gốc: `Views/Home/NewsDetail.cshtml`).
 * Route: /tin-tuc/{slug}
 *
 * Block:
 *   - breadcrumb   : icon Trang chủ > tên chuyên mục > tiêu đề bài (cắt 1 dòng)
 *   - post-content : tiêu đề, ngày đăng, nội dung HTML từ CMS (cuộn trong khung cao cố định)
 *   - related-posts: "Tin khác" — tối đa 5 bài cùng chuyên mục, không gồm bài đang xem.
 *                    MẶC ĐỊNH TẮT (giống bản live), bật bằng IS_RELATED_POSTS_ENABLED
 *                    trong `src/config/api.config.ts`.
 *
 * Luồng dữ liệu (giống HomeController.NewsDetail):
 *   1. sdk.news.getPost(slug)
 *   2. (chỉ khi bật "Tin khác") sdk.news.getRelatedPosts(post.id, 5)
 */

const MESSAGE_CLASS = "p-[40px] text-center text-navy";
const BREADCRUMB_LINK_CLASS = "text-[#7484af] hover:text-amber";
/** Mũi tên ngăn cách breadcrumb (ảnh nền, không có chữ). */
const BREADCRUMB_ARROW_CLASS =
  "block h-24 w-21 bg-[url(/assets/images/news/icon-breadcrumb-arrow.png)] bg-cover bg-center bg-no-repeat mb:h-14 mb:w-14";

interface NewsDetailSectionProps {
  /** Tham số route: slug của bài viết. */
  params: Promise<{ slug: string }>;
}

/** Bài viết kèm danh sách "Tin khác". */
interface PostWithRelated {
  post: Post;
  related: Post[];
}

/** Nạp bài viết và danh sách "Tin khác". `null` nếu không tìm thấy bài. */
async function loadPostWithRelated(slug: string): Promise<PostWithRelated | null> {
  const sdk = getSdk();
  const post = await sdk.news.getPost(slug);
  if (!post) return null;
  if (!IS_RELATED_POSTS_ENABLED) return { post, related: [] };
  const related = await sdk.news.getRelatedPosts(post.id, API_LIMITS.newsDetailRelated);
  return { post, related };
}

export function NewsDetailSection({ params }: NewsDetailSectionProps) {
  const { slug } = use(params);
  const { data, status } = useAsyncData(`news-detail:${slug}`, () =>
    loadPostWithRelated(slug),
  );
  const post = data?.post ?? null;
  const relatedPosts = data?.related ?? [];

  const rawContent = post?.content ?? "";
  const contentHtml = useMemo(
    () => (rawContent ? sanitizeCmsHtml(rawContent) : ""),
    [rawContent],
  );

  return (
    <NewsContentShell name="news-detail" title="Tin tức - Sự kiện">
      <div className="mt-20 mb:px-20">
        {status === "loading" && (
          <div className={MESSAGE_CLASS}>
            <p>Đang tải bài viết...</p>
          </div>
        )}

        {status !== "loading" && !post && (
          <div className={MESSAGE_CLASS}>
            <p>Không tìm thấy bài viết.</p>
            <Link href={NEWS_LIST_PATH} className="text-azure underline">
              Quay lại danh sách tin tức
            </Link>
          </div>
        )}

        {post && (
          <>
            {/* ===== Block: breadcrumb ===== */}
            <div
              data-block="breadcrumb"
              className="fs-28 flex items-center gap-15 border-b-[1px] border-[#7484af] pb-5 text-[#7484af] mb:fs-20 mb:gap-8"
            >
              <Link
                href={HOME_PATH}
                title="Trang chủ"
                className="mb-10 block h-43 w-43 bg-[url(/assets/images/news/icon-home.png)] bg-cover bg-center bg-no-repeat text-[0px] mb:h-32 mb:w-32"
              >
                Trang chủ
              </Link>
              <span aria-hidden="true" className={BREADCRUMB_ARROW_CLASS} />
              <Link
                href={post.category ? buildNewsCategoryPath(post.category.slug) : NEWS_LIST_PATH}
                data-api-source="hub:categories"
                title="Tin tức và sự kiện"
                className={BREADCRUMB_LINK_CLASS}
              >
                {post.category?.title}
              </Link>
              <span aria-hidden="true" className={BREADCRUMB_ARROW_CLASS} />
              <div data-api-source="hub:posts" className="line-clamp-1 max-w-710 mb:max-w-400">{post.title}</div>
            </div>

            {/* ===== Block: post-content ===== */}
            <article data-block="post-content" className="mt-20 text-navy">
              <div data-api-source="hub:posts" className="fs-33 text-center uppercase mb:fs-28">{post.title}</div>
              <div data-api-source="hub:posts" className="mb:text-[2.6458333333vw]">{post.publishedAt}</div>
              {/*
                Nội dung HTML từ CMS, đã làm sạch bằng sanitizeCmsHtml().
                `cms-content`: style bảng, ảnh, tiêu đề trong src/styles/cms-content.css.
              */}
              <div
                data-api-source="hub:posts"
                className="cms-content scrollbar-news fs-25 mt-20 mb-30 h-1310 overflow-y-auto pr-20 text-justify mb:h-690"
                dangerouslySetInnerHTML={{ __html: contentHtml }}
              />
            </article>

            {/* ===== Block: related-posts ===== */}
            {relatedPosts.length > 0 && <RelatedPosts posts={relatedPosts} />}
          </>
        )}
      </div>
    </NewsContentShell>
  );
}

/** BLOCK/related-posts — danh sách "Tin khác" (bản gốc: `.other-news`). */
function RelatedPosts({ posts }: { posts: Post[] }) {
  return (
    <div data-block="related-posts" className="relative pb-50 mb:pb-40">
      <div className="fs-26 text-navy uppercase mb:fs-25">Tin khác</div>
      <ul>
        {posts.map((post) => (
          <li
            key={post.id}
            className="list-disc pt-10 after:mt-10 after:block after:h-3 after:w-full after:bg-[url(/assets/images/common/line-divider.png)] after:bg-size-[100%_100%] after:bg-center after:bg-no-repeat after:content-[''] after:[filter:hue-rotate(45deg)_contrast(0.4)] last:after:hidden hover:bg-[#ffffff4d]"
          >
            <Link
              href={buildNewsDetailPath(post)}
              data-api-source="hub:posts"
              title={post.title}
              className="fs-19 mb-5 line-clamp-2 text-ellipsis text-navy mb:fs-22"
            >
              {post.title}
            </Link>
            <div data-api-source="hub:posts" className="fs-15 mt-10 text-[#5d93dd] opacity-80 mb:fs-17">
              {post.publishedAt}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
