"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { API_LIMITS } from "@/config/api.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useScrollToOnReady } from "@/hooks/useScrollToOnReady";
import { formatDate } from "@/lib/format";
import { getSdk } from "@/lib/sdk-client";
import { buildNewsCategoryPath, buildNewsDetailPath } from "@/lib/urls";
import type { Category } from "@/lib/vtvlive-sdk/index";

import { buildNewsSectionId, NewsContentShell } from "./NewsContentShell";

/**
 * SECTION/NEWS/NewsListSection — trang danh sách tin (bản gốc: `Pages/News.cshtml`).
 * Route: /tin-tuc và /tin-tuc/danh-muc/{slug-chuyên-mục}
 *
 * Block:
 *   - category-tabs: tab chuyên mục, sinh từ sdk.news.getCategories()
 *   - post-list    : danh sách tin của chuyên mục đang chọn (tiêu đề + ngày)
 *
 * Luồng dữ liệu:
 *   1. Nạp chuyên mục. Chuyên mục đang chọn = chuyên mục có slug trùng URL hiện tại
 *      (đọc bằng usePathname nên đúng cả khi bấm Back/Forward); không có thì lấy chuyên mục đầu.
 *   2. Nạp tin: sdk.news.getPosts({ categoryId, limit: 200 }).
 *   3. Bấm tab: đổi URL thành /tin-tuc/danh-muc/{slug} (không tải lại trang) và nạp tin mới.
 *   4. Nạp xong lần đầu: tự cuộn xuống khung nội dung.
 *
 * Khác bản gốc: bản gốc không dùng slug trên URL để chọn tab (luôn mở tab đầu);
 * ở đây /tin-tuc/danh-muc/{slug} mở đúng chuyên mục.
 */

const MESSAGE_CLASS = "p-[40px] text-center";

/** Vị trí của slug chuyên mục trong pathname `/tin-tuc/danh-muc/{slug}` sau khi tách theo "/". */
const CATEGORY_SLUG_SEGMENT_INDEX = 3;

const SECTION_ID = buildNewsSectionId("news-list");

/** Lấy slug (hoặc id) chuyên mục từ pathname; `undefined` nếu URL là `/tin-tuc`. */
function readCategorySlug(pathname: string): string | undefined {
  const segment = pathname.split("/")[CATEGORY_SLUG_SEGMENT_INDEX];
  if (!segment) return undefined;
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/** Chuyên mục khớp slug/id trên URL; không khớp thì lấy chuyên mục đầu tiên. */
function resolveActiveCategory(
  categories: Category[],
  slugFromUrl: string | undefined,
): Category | undefined {
  return (
    categories.find(
      (category) =>
        category.slug === slugFromUrl || String(category.id) === slugFromUrl,
    ) ?? categories[0]
  );
}

export function NewsListSection() {
  const slugFromUrl = readCategorySlug(usePathname());

  const categoriesState = useAsyncData("news-categories", () =>
    getSdk().news.getCategories(),
  );
  const categories = categoriesState.data ?? [];
  const activeCategory = resolveActiveCategory(categories, slugFromUrl);

  // Chờ nạp xong chuyên mục rồi mới nạp tin. Nếu nạp chuyên mục lỗi vẫn nạp
  // tin của mọi chuyên mục (giống bản gốc).
  const isCategoriesSettled = categoriesState.status !== "loading";
  const postsState = useAsyncData(
    isCategoriesSettled ? `news-posts:${activeCategory?.id ?? "all"}` : null,
    () =>
      getSdk().news.getPosts({
        categoryId: activeCategory?.id,
        limit: API_LIMITS.newsListPageSize,
      }),
  );
  const posts = postsState.data ?? [];

  useScrollToOnReady(SECTION_ID, postsState.status !== "loading");

  /** Đổi URL không tải lại trang; usePathname cập nhật theo và nạp tin chuyên mục mới. */
  const handleSelectCategory = (category: Category) => {
    const path = buildNewsCategoryPath(category.slug || category.id);
    window.history.pushState(null, "", path);
  };

  return (
    <NewsContentShell name="news-list" title="Tin tức - Sự kiện">
      <div className="relative w-full pt-50 pb-30 pl-70 mb:px-20 mb:py-40">
        {/* ===== Block: category-tabs ===== */}
        <div data-block="category-tabs" className="mb-30 flex gap-40 mb:justify-center">
          {categories.map((category) => {
            const isActive = category.id === activeCategory?.id;
            return (
              // Nút giữ font mặc định của trình duyệt như bản gốc.
              <button
                key={category.id}
                type="button"
                onClick={() => handleSelectCategory(category)}
                className={`fs-30 min-w-180 cursor-pointer px-30 py-5 [font-family:revert] uppercase transition-all duration-300 mb:py-15 ${
                  isActive
                    ? "bg-[url(/assets/images/news/bg-tab-active.jpg)] bg-size-[100%_100%] bg-center bg-no-repeat text-white"
                    : "text-[#723c34] hover:text-crimson"
                }`}
              >
                <span data-api-source="hub:categories">{category.title}</span>
              </button>
            );
          })}
        </div>

        {/* ===== Block: post-list ===== */}
        <div
          data-block="post-list"
          className="scrollbar-news max-h-1400 overflow-y-auto pr-15 mb:max-h-2480"
        >
          <div className="animate-[fade-in-up_0.4s_ease_forwards]">
            {postsState.status === "loading" && (
              <div className={MESSAGE_CLASS}>
                <p>Đang tải tin tức...</p>
              </div>
            )}

            {postsState.status === "error" && (
              <div className={MESSAGE_CLASS}>
                <p>Không thể tải danh sách tin tức. Vui lòng thử lại sau.</p>
              </div>
            )}

            {postsState.status === "success" && (
              <ul>
                {posts.length === 0 && (
                  <li className={MESSAGE_CLASS}>Không có tin tức nào.</li>
                )}
                {posts.map((post) => (
                  <li
                    key={post.id}
                    className="relative bg-[url(/assets/images/common/line-news.png)] bg-size-[--spacing(1047)_--spacing(3)] bg-bottom bg-no-repeat py-20 pl-35 before:absolute before:top-32 before:left-0 before:h-8 before:w-8 before:rounded-full before:bg-[#620b0c] before:content-[''] last:bg-none mb:bg-size-[--spacing(890)_--spacing(2)] mb:pl-45 mb:before:left-20"
                  >
                    <Link
                      data-api-source="hub:posts"
                      href={buildNewsDetailPath(post)}
                      className="fs-33 mb-5 leading-[1.3] text-black hover:transform-none hover:text-link-hover hover:filter-none"
                    >
                      {post.title || "No title"}
                    </Link>
                    <span data-api-source="hub:posts" className="fs-19 text-[#666]">
                      {formatDate(post.publishedAt || post.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/*
          Vùng phân trang: bản gốc luôn nạp tối đa 200 tin trong một trang nên
          vùng này luôn rỗng. Giữ lại phần tử (và khoảng cách của nó) cho đúng layout.
        */}
        {postsState.status === "success" && posts.length > 0 && (
          <div
            data-block="pagination"
            className="mt-50 flex items-center justify-center gap-10"
          />
        )}
      </div>
    </NewsContentShell>
  );
}
