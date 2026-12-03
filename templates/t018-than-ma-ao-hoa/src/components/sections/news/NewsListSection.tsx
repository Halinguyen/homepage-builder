"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { Pagination } from "@/components/ui/Pagination";
import { PostItem } from "@/components/ui/PostItem";
import { API_LIMITS } from "@/config/api.config";
import { SITE } from "@/config/site.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useScrollToOnReady } from "@/hooks/useScrollToOnReady";
import { useViewport } from "@/hooks/useViewport";
import { getSdk } from "@/lib/sdk-client";
import {
  buildNewsCategoryPath,
  buildPagePath,
  HOME_PATH,
  NEWS_LIST_PATH,
} from "@/lib/urls";

/**
 * SECTION/NEWS/NewsListSection — trang danh sách tin của một chuyên mục
 * (bản gốc: `NewsPage`). Route: /tin-tuc (chuyên mục đầu tiên) hoặc
 * /tin-tuc/danh-muc/{slug-chuyên-mục}; phân trang `?page=N`.
 *
 * Ảnh nền quyết định chiều cao section; khối nội dung canh giữa phủ lên trên:
 *   - breadcrumb: dải đỏ "Trang chủ / {tên chuyên mục}"
 *   - post-list : tối đa 10 tin của trang hiện tại
 *   - pagination: phân trang
 *
 * Luồng dữ liệu:
 *   1. sdk.news.getHomeCategories() -> tìm chuyên mục theo slug trên URL (không có slug = chuyên mục đầu).
 *      Slug không tồn tại -> quay lại trang trước.
 *   2. sdk.news.getPosts({ categoryId, limit: 100 }) -> cắt trang ở trình duyệt.
 *   3. Sau 1 giây tự cuộn xuống khối nội dung.
 */

const ASSET_DIR = "/assets/images/news";
const PAGE_SIZE = API_LIMITS.newsListPageSize;
/** Phần tử mốc để tự cuộn tới (đặt ở vị trí đầu khối nội dung). */
const SCROLL_ANCHOR_ID = "news-scroll-anchor";
const AUTO_SCROLL_DELAY_MS = 1000;

export function NewsListSection() {
  const { category: categorySlug } = useParams<{ category?: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isDesktop } = useViewport();

  const categoriesState = useAsyncData("news-categories", () =>
    getSdk().news.getHomeCategories(),
  );
  const category = categorySlug
    ? categoriesState.data?.find((item) => item.slug === categorySlug)
    : categoriesState.data?.[0];
  const isUnknownCategory = categoriesState.status === "success" && !category;

  useEffect(() => {
    if (isUnknownCategory) router.back();
  }, [isUnknownCategory, router]);

  const { data: postsData } = useAsyncData(
    category ? `news-posts:${category.id}` : null,
    () =>
      getSdk().news.getPosts({
        categoryId: category?.id,
        limit: API_LIMITS.postsPerCategory,
      }),
  );
  const posts = postsData ?? [];
  const pageCount = Math.max(Math.ceil(posts.length / PAGE_SIZE), 1);
  const requestedPage = Number(searchParams.get("page")) || 1;
  const page = Math.min(Math.max(requestedPage, 1), pageCount);
  const visiblePosts = posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleChangePage = (nextPage: number) => {
    const basePath = categorySlug ? buildNewsCategoryPath(categorySlug) : NEWS_LIST_PATH;
    router.push(buildPagePath(basePath, nextPage), { scroll: false });
  };

  useScrollToOnReady(
    SCROLL_ANCHOR_ID,
    AUTO_SCROLL_DELAY_MS,
    { block: "center", inline: "start" },
    isDesktop ? "pc" : "mb",
  );

  return (
    <section id="section-news-list" data-section="news-list" className="relative">
      <div
        id={SCROLL_ANCHOR_ID}
        className="absolute top-556 pc:top-367 left-0 w-full h-144 bg-transparent -z-50"
      />
      <div>
        <picture>
          <source media="(max-width: 768px)" srcSet={`${ASSET_DIR}/bg-news-list--mb.png`} />
          <source media="(min-width: 769px)" srcSet={`${ASSET_DIR}/bg-news-list.png`} />
          <img
            src={`${ASSET_DIR}/bg-news-list.png`}
            className="object-contain"
            alt={SITE.name}
          />
        </picture>
      </div>
      <div className="absolute top-0 z-10 left-1/2 -translate-x-1/2">
        {/* ===== Block: breadcrumb ===== */}
        <div
          data-block="breadcrumb"
          className="bg-primary fs-20 leading-28 pc:fs-30 pc:leading-36 text-start px-32 h-80 flex items-center"
        >
          <Link href={HOME_PATH}>Trang chủ</Link> /{" "}
          <span data-api-source="hub:categories">{category?.title ?? ""}</span>
        </div>
        <div className="border-t-[5px] border-line-soft" />

        <div className="bg-surface-post text-ink w-685 pc:w-1440 h-[calc(1453px_-_80px)] flex flex-col">
          {/* ===== Block: post-list ===== */}
          <div data-block="post-list" className="flex-1 px-24">
            {visiblePosts.map((post) => (
              <PostItem key={post.id} post={post} />
            ))}
          </div>
          {/* ===== Block: pagination ===== */}
          <div className="mb-8 h-111 flex items-center justify-center">
            <Pagination count={pageCount} page={page} onChange={handleChangePage} />
          </div>
        </div>
      </div>
    </section>
  );
}
