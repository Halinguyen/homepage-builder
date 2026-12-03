"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { API_LIMITS } from "@/config/api.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getSdk } from "@/lib/sdk-client";
import {
  buildNewsCategoryPath,
  buildNewsDetailPath,
  buildPagePath,
  buildSectionAnchor,
} from "@/lib/urls";
import type { Category } from "@/lib/vtvlive-sdk/index";

import { NewsContentShell } from "./NewsContentShell";

/**
 * SECTION/NEWS/NewsListSection — trang danh sách tin (bản gốc: `Views/News/Index.cshtml`
 * + `NewsController.Index`). Route: /tin-tuc, /tin-tuc/danh-muc/{slug}, tham số ?page=N.
 *
 * Block:
 *   - category-tabs: mỗi chuyên mục một link tab (đổi URL sang /tin-tuc/danh-muc/{slug})
 *   - post-list    : 8 tin của trang hiện tại (tiêu đề + ngày)
 *   - pagination   : "Đầu Trang", các số trang, "Trang Cuối" — chỉ hiện khi có > 1 trang
 *
 * Luồng dữ liệu:
 *   1. sdk.news.getHomeCategories(). Chuyên mục đang chọn = chuyên mục có slug
 *      trùng URL; không khớp thì lấy chuyên mục đầu tiên.
 *   2. sdk.news.getPosts({ categoryId, limit: 10000 }) rồi tự cắt trang ở trình duyệt
 *      (bản gốc cắt trang ở server với cùng công thức).
 */

/** Vị trí của slug chuyên mục trong pathname `/tin-tuc/danh-muc/{slug}` sau khi tách theo "/". */
const CATEGORY_SLUG_SEGMENT_INDEX = 3;

/** Gắn anchor tới khung nội dung của trang tin tương ứng. */
const toListHref = (path: string) => buildSectionAnchor("news-list", path);

const MESSAGE_CLASS = "p-[40px] text-center";
const PAGE_LINK_CLASS =
  "fs-20 px-8 py-5 hover:transform-none hover:text-crimson hover:filter-none mb:fs-24";

/** Lấy slug chuyên mục từ pathname; `undefined` nếu URL là `/tin-tuc`. */
function readCategorySlug(pathname: string): string | undefined {
  const segment = pathname.split("/")[CATEGORY_SLUG_SEGMENT_INDEX];
  if (!segment) return undefined;
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/** Đọc số trang từ `?page=`, giới hạn trong khoảng 1..totalPages. */
function readPage(rawPage: string | null, totalPages: number): number {
  const page = Number.parseInt(rawPage ?? "1", 10);
  if (Number.isNaN(page)) return 1;
  return Math.min(Math.max(page, 1), totalPages);
}

export function NewsListSection() {
  const slugFromUrl = readCategorySlug(usePathname());
  const rawPage = useSearchParams().get("page");

  const categoriesState = useAsyncData("news-categories", () =>
    getSdk().news.getHomeCategories(),
  );
  const categories: Category[] = categoriesState.data ?? [];
  const activeCategory =
    categories.find((category) => category.slug === slugFromUrl) ?? categories[0];

  // Chỉ nạp tin khi đã biết chuyên mục; không có chuyên mục nào thì coi như danh sách rỗng.
  const postsState = useAsyncData(
    activeCategory ? `news-posts:${activeCategory.id}` : null,
    () =>
      getSdk().news.getPosts({
        categoryId: activeCategory?.id,
        limit: API_LIMITS.newsListFetchLimit,
      }),
  );
  const isLoading =
    categoriesState.status === "loading" ||
    (activeCategory !== undefined && postsState.status === "loading");

  const allPosts = postsState.data ?? [];
  const totalPages = Math.max(1, Math.ceil(allPosts.length / API_LIMITS.newsPageSize));
  const currentPage = readPage(rawPage, totalPages);
  const pageStart = (currentPage - 1) * API_LIMITS.newsPageSize;
  const posts = allPosts.slice(pageStart, pageStart + API_LIMITS.newsPageSize);
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <NewsContentShell name="news-list" title="Tin tức - Sự kiện">
      <div className="relative w-full pt-50 pb-30 pl-70 mb:px-40 mb:py-80">
        {/* ===== Block: category-tabs ===== */}
        <div data-block="category-tabs" className="mb-30 flex gap-40 mb:justify-center">
          {categories.map((category) => {
            const isActive = category.id === activeCategory?.id;
            return (
              <Link
                key={category.id}
                data-api-source="hub:categories"
                href={toListHref(buildNewsCategoryPath(category.slug))}
                className={`fs-30 min-w-180 cursor-pointer px-30 py-5 text-center uppercase duration-300 mb:py-15 ${
                  isActive
                    ? "bg-[url(/assets/images/news/bg-tab-active.png)] bg-size-[100%_100%] bg-center bg-no-repeat text-white"
                    : "text-[#9f3432]"
                }`}
              >
                {category.title}
              </Link>
            );
          })}
        </div>

        {/* ===== Block: post-list ===== */}
        <div
          data-block="post-list"
          className="scrollbar-news-list max-h-1300 overflow-y-auto pr-15 mb:max-h-2300 mb:pr-0"
        >
          <div className="animate-[fade-in-up_0.4s_ease_forwards]">
            <ul>
              {isLoading && <li className={MESSAGE_CLASS}>Đang tải tin tức...</li>}
              {!isLoading && posts.length === 0 && (
                <li className="relative py-20 pl-35 mb:pl-45">
                  Chưa có bài viết nào trong mục này.
                </li>
              )}
              {posts.map((post) => (
                <li
                  key={post.id}
                  className="relative bg-[url(/assets/images/common/line-news.png)] bg-size-[--spacing(1047)_--spacing(3)] bg-bottom bg-no-repeat py-20 pl-35 before:absolute before:top-32 before:left-0 before:h-8 before:w-8 before:rounded-full before:bg-primary before:content-[''] last:bg-none mb:bg-size-[--spacing(890)_--spacing(2)] mb:pl-45 mb:before:left-20"
                >
                  <Link
                    href={buildSectionAnchor("news-detail", buildNewsDetailPath(post))}
                    data-api-source="hub:posts"
                    className="fs-33 mb-5 leading-[1.3] text-black hover:transform-none hover:filter-none"
                  >
                    {post.title}
                  </Link>
                  <span data-api-source="hub:posts" className="fs-19 text-primary">{post.publishedAt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ===== Block: pagination ===== */}
        {activeCategory && totalPages > 1 && (
          <div
            data-block="pagination"
            className="mt-50 flex items-center justify-center gap-10 text-[#ff7e00]"
          >
            <Link
              href={toListHref(buildPagePath(buildNewsCategoryPath(activeCategory.slug), 1))}
              className={`${PAGE_LINK_CLASS} font-medium text-[#ff7e00]`}
            >
              Đầu Trang
            </Link>
            {pageNumbers.map((page) => (
              <Link
                key={page}
                href={toListHref(buildPagePath(buildNewsCategoryPath(activeCategory.slug), page))}
                aria-current={page === currentPage ? "page" : undefined}
                className={`${PAGE_LINK_CLASS} ${
                  page === currentPage
                    ? "font-bold text-primary"
                    : "font-medium text-[#ff7e00]"
                }`}
              >
                {page}
              </Link>
            ))}
            <Link
              href={toListHref(
                buildPagePath(buildNewsCategoryPath(activeCategory.slug), totalPages),
              )}
              className={`${PAGE_LINK_CLASS} font-medium text-[#ff7e00]`}
            >
              Trang Cuối
            </Link>
          </div>
        )}
      </div>
    </NewsContentShell>
  );
}
