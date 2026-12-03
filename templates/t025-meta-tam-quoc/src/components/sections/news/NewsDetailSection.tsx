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
  HOME_PATH,
  NEWS_LIST_PATH,
} from "@/lib/urls";
import type { Post, PostDetail } from "@/lib/vtvlive-sdk/index";

/**
 * SECTION/NEWS/NewsDetailSection — nội dung trang chi tiết tin
 * (bản gốc: `.news-content` trong Views/Home/NewsDetail.cshtml). Route: /tin-tuc/{slug}
 *
 * Block:
 *   - breadcrumb   : icon Trang chủ > tên chuyên mục > tiêu đề bài (cắt 1 dòng)
 *   - post-content : tiêu đề, ngày đăng (nguyên văn từ API), nội dung HTML từ CMS
 *                    cuộn dọc trong khung cao cố định
 *   - related-posts: "Tin khác" — tối đa 5 tin cùng chuyên mục (bỏ bài đang xem)
 *                    + link "Xem thêm" mở trang tin đúng chuyên mục
 *
 * Luồng dữ liệu (giống HomeController.NewsDetail của bản gốc):
 *   1. sdk.news.getPost(slug)
 *   2. sdk.news.getPosts({ categoryId, limit: 5, hotFirst: false }) -> lọc bỏ bài hiện tại
 *      (thứ tự API, mới nhất trước; bản gốc không đưa bài HOT lên đầu)
 * Không tìm thấy bài: hiện thông báo (bản gốc trả trang lỗi 404 dạng chữ thô).
 */

const MESSAGE_CLASS = "p-[40px] text-center";

const BREADCRUMB_LINK_CLASS = "w-auto text-ink hover:text-link-hover";
/** Mũi tên ngăn cách breadcrumb (ảnh nền, không có chữ). */
const BREADCRUMB_ARROW_CLASS =
  "block h-24 w-21 bg-[url(/assets/images/news/icon-breadcrumb-arrow.png)] bg-cover bg-center bg-no-repeat mb:h-14 mb:w-14";

interface NewsDetailSectionProps {
  /** Tham số route: slug của bài viết. */
  params: Promise<{ slug: string }>;
}

/** Nạp bài viết và các tin cùng chuyên mục (không gồm chính bài đó). */
async function loadPostWithRelated(slug: string): Promise<PostDetail | null> {
  const sdk = getSdk();
  const post = await sdk.news.getPost(slug);
  if (!post) return null;

  try {
    const categoryPosts = await sdk.news.getPosts({
      categoryId: post.categoryId,
      limit: API_LIMITS.newsDetailRelated,
      hotFirst: false,
    });
    const related = categoryPosts
      .filter((item) => item.id !== post.id)
      .slice(0, API_LIMITS.newsDetailRelated);
    return { post, related };
  } catch (error: unknown) {
    console.warn("Không nạp được tin cùng chuyên mục:", error);
    return { post, related: [] };
  }
}

export function NewsDetailSection({ params }: NewsDetailSectionProps) {
  const { slug } = use(params);
  const detailState = useAsyncData(`news-detail:${slug}`, () =>
    loadPostWithRelated(slug),
  );
  const post = detailState.data?.post ?? null;
  const relatedPosts = detailState.data?.related ?? [];
  const isLoading = detailState.status === "loading";

  const rawContent = post?.content ?? "";
  const contentHtml = useMemo(
    () => (rawContent ? sanitizeCmsHtml(rawContent) : ""),
    [rawContent],
  );

  if (isLoading) {
    return (
      <div className={MESSAGE_CLASS}>
        <p>Đang tải bài viết...</p>
      </div>
    );
  }
  if (!post) {
    return (
      <div className={MESSAGE_CLASS}>
        <p>Không tìm thấy bài viết.</p>
        <a href={NEWS_LIST_PATH}>Quay lại danh sách tin tức</a>
      </div>
    );
  }

  const categoryPath = post.category
    ? buildNewsCategoryPath(post.category.slug)
    : NEWS_LIST_PATH;

  return (
    <div className="mt-40 mb:mt-0">
      {/* ===== Block: breadcrumb ===== */}
      <div
        data-block="breadcrumb"
        className="fs-28 flex items-center gap-15 border-b border-ink pb-5 text-ink mb:fs-20 mb:gap-8 mb:border-[#7484af]"
      >
        <Link
          href={HOME_PATH}
          title="Trang chủ"
          className="mb-10 block h-43 w-43 bg-[url(/assets/images/news/icon-home.png)] bg-cover bg-center bg-no-repeat text-[0px] mb:h-32 mb:w-32"
        >
          Trang chủ
        </Link>
        <span aria-hidden="true" className={BREADCRUMB_ARROW_CLASS} />
        <a data-api-source="hub:categories" href={categoryPath} title="Tin tức và sự kiện" className={BREADCRUMB_LINK_CLASS}>
          {post.category?.title}
        </a>
        <span aria-hidden="true" className={BREADCRUMB_ARROW_CLASS} />
        <div data-api-source="hub:posts" className="line-clamp-1 max-w-710 mb:max-w-400">{post.title}</div>
      </div>

      {/* ===== Block: post-content ===== */}
      <article data-block="post-content" className="mt-20 text-ink">
        <div data-api-source="hub:posts" className="fs-33 text-center uppercase mb:fs-28">{post.title}</div>
        <div data-api-source="hub:posts" className="mb:text-[10px]">{post.publishedAt}</div>
        {/*
          Nội dung HTML từ CMS, đã làm sạch bằng sanitizeCmsHtml().
          Style cho thẻ con (bảng, ảnh, tiêu đề...): src/styles/cms-content.css.
        */}
        <div
          data-api-source="hub:posts"
          className="cms-content scrollbar-news fs-25 mt-20 mb-30 h-1050 overflow-y-scroll pr-20 pb-20 text-justify mb:h-690 mb:pb-[1.0416666667vw] mb:[&::-webkit-scrollbar]:w-6 mb:[&::-webkit-scrollbar]:rounded-[--spacing(6)] mb:[&::-webkit-scrollbar-thumb]:rounded-[--spacing(3)]"
          dangerouslySetInnerHTML={{ __html: contentHtml }}
        />
      </article>

      {/* ===== Block: related-posts ===== */}
      {relatedPosts.length > 0 && (
        <RelatedPosts posts={relatedPosts} categoryPath={categoryPath} />
      )}
    </div>
  );
}

interface RelatedPostsProps {
  posts: Post[];
  /** Link "Xem thêm": trang tin mở đúng chuyên mục. */
  categoryPath: string;
}

/** BLOCK/related-posts — danh sách "Tin khác" (bản gốc: `.other-news`). */
function RelatedPosts({ posts, categoryPath }: RelatedPostsProps) {
  return (
    <div data-block="related-posts" className="relative pb-50 mb:pb-40">
      <div className="fs-26 text-ink capitalize mb:fs-25">Tin khác</div>
      <ul className="m-0 p-0 mb:pl-20">
        {posts.map((post) => (
          <li
            key={post.id}
            className="list-disc pt-10 after:mt-10 after:block after:h-[1px] after:w-full after:bg-[url(/assets/images/common/line-divider.png)] after:bg-size-[100%_100%] after:bg-center after:bg-no-repeat after:content-[''] last:after:hidden"
          >
            <a
              href={buildNewsDetailPath(post)}
              data-api-source="hub:posts"
              title={post.title}
              className="fs-19 mb-5 line-clamp-2 text-ellipsis text-ink hover:text-link-hover mb:fs-22"
            >
              {post.title}
            </a>
            <div data-api-source="hub:posts" className="fs-15 mt-10 text-muted opacity-80 mb:fs-17">
              {post.publishedAt}
            </div>
          </li>
        ))}
      </ul>
      <a
        href={categoryPath}
        title="Xem thêm"
        className="fs-22 absolute right-0 bottom-30 text-black capitalize transition-all duration-300 ease-[ease] hover:scale-110 hover:text-ink mb:right-40 mb:bottom-[1.5625vw]"
      >
        Xem thêm
      </a>
    </div>
  );
}
