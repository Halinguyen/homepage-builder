"use client";

import Link from "next/link";
import { use, useMemo } from "react";

import { API_LIMITS } from "@/config/api.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { sanitizeCmsHtml } from "@/lib/sanitize-html";
import { getSdk } from "@/lib/sdk-client";
import {
  buildNewsCategoryPath,
  buildNewsDetailPath,
  buildSectionAnchor,
  HOME_PATH,
  NEWS_LIST_PATH,
} from "@/lib/urls";
import type { Post } from "@/lib/vtvlive-sdk/index";

import { NewsContentShell } from "./NewsContentShell";

/**
 * SECTION/NEWS/NewsDetailSection — trang chi tiết tin (bản gốc: `Views/News/Detail.cshtml`
 * + `NewsController.Detail`). Route: /tin-tuc/{slug}
 *
 * Block:
 *   - breadcrumb   : icon Trang chủ > TIN TỨC (về chuyên mục của bài) > tiêu đề bài
 *   - post-content : tiêu đề + nội dung HTML từ CMS (element post-body, tự cuộn khi dài)
 *   - related-posts: "Tin Khác" — tối đa 3 bài cùng chuyên mục + link "Xem Thêm >"
 *
 * Luồng dữ liệu:
 *   1. sdk.news.getPost(slug)                          -> bài viết (kèm chuyên mục)
 *   2. sdk.news.getPosts({ categoryId, limit: 4 })     -> bỏ bài đang xem, lấy 3 bài đầu
 * Không tìm thấy bài: hiện thông báo (bản gốc trả trang lỗi 404).
 */

/** Link tới khung nội dung của trang danh sách tin. */
const toListHref = (path: string) => buildSectionAnchor("news-list", path);

const MESSAGE_CLASS = "p-[40px] text-center";

const BREADCRUMB_LINK_CLASS =
  "font-medium text-black hover:transform-none hover:text-crimson hover:filter-none";
/** Mũi tên ngăn cách breadcrumb (ảnh nền, không có chữ). */
const BREADCRUMB_ARROW_CLASS =
  "mx-5 inline-block h-24 w-21 bg-[url(/assets/images/news/icon-breadcrumb-arrow.png)] bg-contain bg-center bg-no-repeat";
const TEXT_LINK_HOVER_CLASS =
  "hover:transform-none hover:text-primary hover:filter-none";

interface PostWithRelated {
  post: Post;
  otherPosts: Post[];
}

/** Nạp bài viết theo slug và các bài khác cùng chuyên mục. `null` nếu không có bài. */
async function loadPostWithRelated(slug: string): Promise<PostWithRelated | null> {
  const sdk = getSdk();
  const post = await sdk.news.getPost(slug);
  if (!post) return null;

  const categoryPosts = await sdk.news.getPosts({
    categoryId: post.categoryId,
    limit: API_LIMITS.relatedPostsFetchLimit,
  });
  const otherPosts = categoryPosts
    .filter((item) => item.id !== post.id)
    .slice(0, API_LIMITS.relatedPostsShown);
  return { post, otherPosts };
}

interface NewsDetailSectionProps {
  /** Tham số route: slug của bài viết. */
  params: Promise<{ slug: string }>;
}

export function NewsDetailSection({ params }: NewsDetailSectionProps) {
  const { slug } = use(params);
  const detailState = useAsyncData(`news-detail:${slug}`, () =>
    loadPostWithRelated(slug),
  );
  const post = detailState.data?.post ?? null;
  const otherPosts = detailState.data?.otherPosts ?? [];
  const isLoading = detailState.status === "loading";

  const rawContent = post?.content ?? "";
  const contentHtml = useMemo(
    () => (rawContent ? sanitizeCmsHtml(rawContent) : ""),
    [rawContent],
  );

  const categoryHref = toListHref(
    post?.category ? buildNewsCategoryPath(post.category.slug) : NEWS_LIST_PATH,
  );

  return (
    <NewsContentShell name="news-detail" title="Tin tức">
      <div className="w-full pt-50 pb-30 pl-70 mb:px-40 mb:pt-50 mb:pb-0">
        {isLoading && (
          <div className={MESSAGE_CLASS}>
            <p>Đang tải bài viết...</p>
          </div>
        )}

        {!isLoading && !post && (
          <div className={MESSAGE_CLASS}>
            <p>Không tìm thấy bài viết hoặc đã xảy ra lỗi.</p>
            <Link href={toListHref(NEWS_LIST_PATH)} className="text-[#0000ee]">
              Quay lại danh sách tin tức
            </Link>
          </div>
        )}

        {post && (
          <>
            {/* ===== Block: breadcrumb ===== */}
            <div
              data-block="breadcrumb"
              className="mb-30 border-b-[2px] border-[#401e11] pb-10"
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
                <Link href={categoryHref} className={BREADCRUMB_LINK_CLASS}>
                  TIN TỨC
                </Link>
                <span aria-hidden="true" className={BREADCRUMB_ARROW_CLASS} />
                <span data-api-source="hub:posts" className="text-black mb:w-[68%]">{post.title}</span>
              </div>
            </div>

            {/* ===== Block: post-content ===== */}
            <div data-block="post-content">
            <h2 data-api-source="hub:posts" className="fs-33 mb-30 text-center leading-[1.2] font-normal text-[#8b1010] uppercase mb:fs-30">
              {post.title}
            </h2>
            {/*
              Nội dung HTML từ CMS, đã làm sạch bằng sanitizeCmsHtml().
              `cms-content`: khôi phục style mặc định của trình duyệt (src/styles/cms-content.css).
              Link trong bài không phóng to khi hover (giống bản gốc).
            */}
            <div
              data-element="post-body"
              data-api-source="hub:posts"
              className="cms-content scrollbar-news fs-18 max-h-950 overflow-y-auto pr-15 leading-[1.6] text-black mb:fs-30 mb:max-h-1650 mb:px-15 [&_a:hover]:[transform:scale(1)] [&_img]:h-auto [&_img]:max-w-full [&_p]:mb-15"
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />
            </div>

            {/* ===== Block: related-posts ===== */}
            {otherPosts.length > 0 && (
              <div data-block="related-posts" className="mt-10 pt-10 mb:mt-20 mb:p-0">
                <h3 className="fs-26 font-bold text-primary mb:fs-32 mb:mb-10">Tin Khác</h3>
                <ul>
                  {otherPosts.map((item) => (
                    <li
                      key={item.id}
                      className="relative flex flex-col gap-5 bg-[url(/assets/images/common/line-news.png)] bg-size-[--spacing(1047)_--spacing(3)] bg-bottom bg-no-repeat py-10 pl-20 before:absolute before:top-15 before:left-0 before:fs-24 before:text-primary before:content-['•'] last:bg-none"
                    >
                      <Link
                        href={buildSectionAnchor("news-detail", buildNewsDetailPath(item))}
                        data-api-source="hub:posts"
                        className={`fs-22 leading-[1.3] text-black mb:fs-32 ${TEXT_LINK_HOVER_CLASS}`}
                      >
                        {item.title}
                      </Link>
                      <span data-api-source="hub:posts" className="fs-16 text-primary mb:fs-25">{item.publishedAt}</span>
                    </li>
                  ))}
                </ul>
                <div className="mb-20 flex justify-end pr-50">
                  <Link
                    href={categoryHref}
                    className={`fs-22 block w-150 font-bold text-black mb:fs-32 mb:w-200 ${TEXT_LINK_HOVER_CLASS}`}
                  >
                    Xem Thêm &gt;
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </NewsContentShell>
  );
}
