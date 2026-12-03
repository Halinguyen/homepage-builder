"use client";

import { usePathname } from "next/navigation";

import { API_LIMITS } from "@/config/api.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { formatPublishedAt } from "@/lib/format";
import { getSdk } from "@/lib/sdk-client";
import { buildNewsCategoryPath, buildNewsDetailPath } from "@/lib/urls";
import type { Category } from "@/lib/vtvlive-sdk/index";

/**
 * SECTION/NEWS/NewsListSection — nội dung trang danh sách tin
 * (bản gốc: `.news-content.news-block` trong Views/Home/News.cshtml).
 * Route: /tin-tuc và /tin-tuc/danh-muc/{slug-chuyên-mục}
 *
 * Block:
 *   - category-tabs: tab chuyên mục, sinh từ sdk.news.getCategories()
 *   - post-list    : tin của chuyên mục đang chọn (tiêu đề + ngày giờ)
 *
 * Chọn tab bằng đường dẫn URL (bản gốc dùng hash: /Home/News#su-kien-4):
 *   1. Tab đang chọn = tab có slug trùng URL hiện tại (đọc bằng usePathname nên đúng cả
 *      khi bấm Back/Forward) -> nếu không có: tab đầu tiên.
 *   2. Bấm tab: đổi URL thành /tin-tuc/danh-muc/{slug} bằng history.replaceState
 *      (không thêm lịch sử, không tải lại trang, không cuộn trang).
 *   3. Tin của mỗi chuyên mục: sdk.news.getPosts({ categoryId, limit: 100, hotFirst: false }).
 *      Giữ đúng thứ tự API (mới nhất trước) như bản gốc, không đưa bài HOT lên đầu.
 *      (Bản gốc nạp sẵn tin của mọi chuyên mục ở server; ở đây nạp khi mở tab.)
 *
 * Desktop: danh sách cuộn dọc trong khung cao 1400px thiết kế.
 * Mobile : danh sách dài tự nhiên, không cuộn riêng.
 */

/** Vị trí của slug chuyên mục trong pathname `/tin-tuc/danh-muc/{slug}` sau khi tách theo "/". */
const CATEGORY_SLUG_SEGMENT_INDEX = 3;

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

export function NewsListSection() {
  const slugFromUrl = readCategorySlug(usePathname());

  const categoriesState = useAsyncData("news-categories", () =>
    getSdk().news.getCategories(),
  );
  const categories = categoriesState.data ?? [];
  const activeCategory =
    categories.find(
      (category) =>
        category.slug === slugFromUrl || String(category.id) === slugFromUrl,
    ) ?? categories[0];

  const postsState = useAsyncData(
    activeCategory ? `news-posts:${activeCategory.id}` : null,
    () =>
      getSdk().news.getPosts({
        categoryId: activeCategory?.id,
        limit: API_LIMITS.newsListPerCategory,
        hotFirst: false,
      }),
  );
  const posts = postsState.data ?? [];

  /** Đổi URL không tải lại trang; usePathname cập nhật theo và nạp tin chuyên mục mới. */
  const handleSelectCategory = (category: Category) => {
    const path = buildNewsCategoryPath(category.slug || category.id);
    window.history.replaceState(null, "", path);
  };

  return (
    <div className="mt-40 mb:mt-0 mb:min-h-560">
      {/* ===== Block: category-tabs ===== */}
      <div
        data-block="category-tabs"
        className="mb-20 flex gap-30 mb:justify-around mb:gap-0"
      >
        {categories.map((category) => {
          const isActive = category.id === activeCategory?.id;
          return (
            <button
              key={category.id}
              type="button"
              data-api-source="hub:categories"
              title={category.title}
              onClick={() => handleSelectCategory(category)}
              className={`fs-30 relative h-50 cursor-pointer px-20 text-center lh-50 uppercase transition-all duration-300 ease-[ease] hover:bg-[url(/assets/images/news/bg-tab-active.png)] hover:bg-size-[100%_100%] hover:bg-center hover:bg-no-repeat hover:text-white mb:fs-25 mb:h-44 mb:lh-44 ${
                isActive
                  ? "bg-[url(/assets/images/news/bg-tab-active.png)] bg-size-[100%_100%] bg-center bg-no-repeat text-white"
                  : "text-[#442405]"
              }`}
            >
              {category.title}
            </button>
          );
        })}
        {categoriesState.status !== "loading" && categories.length === 0 && (
          <p>Không có dữ liệu tab nào!</p>
        )}
      </div>

      {/* ===== Block: post-list ===== */}
      {activeCategory && (
        <div
          data-block="post-list"
          className="scrollbar-news relative mt-30 h-1400 w-full overflow-x-hidden overflow-y-auto pr-20 pl-10 mb:h-auto mb:overflow-visible mb:p-0 mb:[scrollbar-width:none] mb:[&::-webkit-scrollbar]:w-0"
        >
          <ul>
            {posts.map((post) => (
              <li
                key={post.id}
                // ::after = chấm tròn đầu dòng, ::before = đường kẻ dưới mỗi tin
                className="relative py-15 pl-10 before:absolute before:bottom-0 before:left-0 before:block before:h-2 before:w-full before:bg-[url(/assets/images/common/line-divider.png)] before:bg-size-[100%_100%] before:bg-center before:bg-no-repeat before:content-[''] after:absolute after:top-35 after:-left-10 after:block after:h-10 after:w-10 after:rounded-full after:bg-[#620b0c] after:content-[''] last:before:hidden mb:pl-0 mb:before:h-[1px] mb:after:top-25 mb:after:left-0 mb:after:h-5 mb:after:w-5"
              >
                <a
                  href={buildNewsDetailPath(post)}
                  data-api-source="hub:posts"
                  title={post.title}
                  className="fs-33 mb-10 block w-full text-left lh-50 font-normal text-black not-italic hover:text-[#033e65] mb:fs-25 mb:pl-16 mb:lh-30 mb:font-sans"
                >
                  {post.title}
                </a>
                <span data-api-source="hub:posts" className="fs-25 text-muted opacity-80 mb:fs-18 mb:pl-16">
                  {formatPublishedAt(post.publishedAt)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
