"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { API_LIMITS } from "@/config/api.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { formatPublishedAt } from "@/lib/format";
import { getSdk } from "@/lib/sdk-client";
import { buildNewsCategoryPath, buildNewsDetailPath } from "@/lib/urls";
import type { Category } from "@/lib/vtvlive-sdk/index";

import { buildNewsSectionId, NewsContentShell } from "./NewsContentShell";

/**
 * SECTION/NEWS/NewsListSection — nội dung trang danh sách tin
 * (bản gốc: `Views/Home/News.cshtml`).
 * Route: /tin-tuc và /tin-tuc/danh-muc/{slug-chuyên-mục}
 *
 * Block:
 *   - category-tabs: mỗi chuyên mục một tab
 *   - post-list    : danh sách tin của tab đang chọn, cuộn trong khung
 *
 * Luồng dữ liệu (giống HomeController.News):
 *   1. sdk.news.getCategories()
 *   2. với MỖI chuyên mục: sdk.news.getPosts({ categoryId, limit: 100 })
 * Chọn tab bằng đường dẫn URL (bản gốc dùng hash: /Home/News#huong-dan-5):
 *   1. Tab đang chọn = tab có slug trùng URL hiện tại (đọc bằng usePathname nên đúng cả
 *      khi bấm Back/Forward) -> nếu không có: tab đầu tiên.
 *   2. Bấm tab: đổi URL thành /tin-tuc/danh-muc/{slug} bằng history.replaceState
 *      (không thêm lịch sử, không tải lại trang) rồi cuộn tới khung tin.
 *
 * Vừa vào trang, thanh tab được cuộn lên đầu khung nhìn (bản gốc gán `location.hash = slug` nên
 * trình duyệt nhảy tới thẻ tab có `id` = slug).
 *
 * Danh sách luôn hiện thanh cuộn dọc (bản live: news.css đặt `overflow-y: scroll`).
 */

/** Vị trí của slug chuyên mục trong pathname `/tin-tuc/danh-muc/{slug}` sau khi tách theo "/". */
const CATEGORY_SLUG_SEGMENT_INDEX = 3;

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

/** Chuyên mục kèm toàn bộ tin của nó. */
async function loadNewsCategories(): Promise<Category[]> {
  const sdk = getSdk();
  const categories = await sdk.news.getCategories();
  return Promise.all(
    categories.map(async (category) => {
      try {
        const posts = await sdk.news.getPosts({
          categoryId: category.id,
          limit: API_LIMITS.newsListPerCategory,
        });
        return { ...category, posts };
      } catch (error: unknown) {
        console.error(`[NewsListSection] Lỗi nạp tin chuyên mục ${category.id}:`, error);
        return category;
      }
    }),
  );
}

export function NewsListSection() {
  const slugFromUrl = readCategorySlug(usePathname());
  const { data, status } = useAsyncData("news-categories", loadNewsCategories);
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    tabsRef.current?.scrollIntoView({ behavior: "instant", block: "start" });
  }, []);

  const categories = data ?? [];
  const activeCategory =
    categories.find((category) => category.slug === slugFromUrl) ?? categories[0];

  /** Đổi URL không tải lại trang; usePathname cập nhật theo nên tab đổi theo. */
  const handleSelectCategory = (category: Category) => {
    if (category.id === activeCategory?.id) return;
    window.history.replaceState(null, "", buildNewsCategoryPath(category.slug));
    document
      .getElementById(buildNewsSectionId("news-list"))
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <NewsContentShell name="news-list" title="Tin tức - Sự kiện">
      <div className="mt-20 px-30 py-[0.1666666667vw] mb:px-30 mb:py-20">
        {/* ===== Block: category-tabs (bản gốc lồng 2 lớp flex nên khoảng cách dưới gấp đôi) ===== */}
        <div className="mb-20 flex gap-30 mb:gap-0">
          <div ref={tabsRef} data-block="category-tabs" className="mb-20 flex gap-30 mb:gap-0">
            {categories.map((category) => {
              const isActive = category.id === activeCategory?.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  data-api-source="hub:categories"
                  title={category.title}
                  onClick={() => handleSelectCategory(category)}
                  className={`fs-30 relative cursor-pointer px-20 py-10 uppercase transition-all duration-300 ease-[ease] hover:bg-azure hover:text-white mb:fs-25 ${
                    isActive ? "bg-azure text-white" : "text-navy"
                  }`}
                >
                  {category.title}
                </button>
              );
            })}
            {status !== "loading" && categories.length === 0 && (
              <p>Không có dữ liệu tab nào!</p>
            )}
          </div>
        </div>

        {/* ===== Block: post-list ===== */}
        {activeCategory && (
          <div
            data-block="post-list"
            className="scrollbar-news relative mt-30 h-1555 w-full overflow-y-scroll pr-20 pl-10 mb:h-1070 mb:px-10"
          >
            <ul>
              {activeCategory.posts.map((post) => (
                <li
                  key={post.id}
                  className="relative py-15 pl-10 before:absolute before:bottom-0 before:left-0 before:block before:h-3 before:w-full before:bg-[url(/assets/images/common/line-divider.png)] before:bg-size-[100%_100%] before:bg-center before:bg-no-repeat before:content-[''] before:[filter:hue-rotate(45deg)_contrast(0.4)] after:absolute after:top-[35px] after:left-[calc(var(--spacing)*-10)] after:block after:h-[5px] after:w-[5px] after:rounded-full after:bg-navy after:content-[''] last:before:hidden mb:after:top-35 mb:after:h-5 mb:after:w-5"
                >
                  <Link
                    href={buildNewsDetailPath(post)}
                    data-api-source="hub:posts"
                    title={post.title}
                    className="fs-33 mb-10 line-clamp-2 text-left font-normal text-navy normal-case hover:text-azure mb:fs-25"
                  >
                    {post.title}
                  </Link>
                  <span data-api-source="hub:posts" className="fs-16 text-azure opacity-80 mb:fs-18">
                    {formatPublishedAt(post.publishedAt)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </NewsContentShell>
  );
}
