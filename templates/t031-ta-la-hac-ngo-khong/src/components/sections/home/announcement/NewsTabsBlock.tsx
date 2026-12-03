"use client";

import Link from "next/link";
import { useState } from "react";

import { API_LIMITS } from "@/config/api.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getSdk } from "@/lib/sdk-client";
import {
  buildNewsCategoryPath,
  buildNewsDetailPath,
  buildSectionAnchor,
  NEWS_LIST_PATH,
} from "@/lib/urls";
import type { Category, Post } from "@/lib/vtvlive-sdk/index";

/**
 * BLOCK/announcement/NewsTabsBlock — khối tin tức theo tab (bản gốc: `.news-block`).
 *
 * Element:
 *   - category-tabs: mỗi chuyên mục một nút tab + nút "+" xem tổng hợp
 *   - post-list    : 4 tin mới nhất của tab đang chọn (tiêu đề tối đa 2 dòng + ngày)
 *   - "Xem thêm": mở trang danh sách tin của chuyên mục đang chọn
 *
 * Dữ liệu (giống HomeController.Index của bản gốc):
 *   1. sdk.news.getHomeCategories()                -> danh sách tab (tab đầu là mặc định)
 *   2. sdk.news.getPosts({ categoryId, limit: 4 }) -> tin của từng tab, nạp song song
 * Mobile: khối nằm trong khung hình cuộn giấy (ảnh nền) với padding lớn.
 */

interface HomeNews {
  categories: Category[];
  /** Tin của từng chuyên mục, khoá là id chuyên mục. */
  postsByCategory: Record<number, Post[]>;
}

/** Nạp chuyên mục rồi nạp song song tin của từng chuyên mục. */
async function loadHomeNews(): Promise<HomeNews> {
  const sdk = getSdk();
  const categories = await sdk.news.getHomeCategories();
  const postLists = await Promise.all(
    categories.map((category) =>
      sdk.news.getPosts({
        categoryId: category.id,
        limit: API_LIMITS.homePostsPerCategory,
      }),
    ),
  );
  const postsByCategory = Object.fromEntries(
    categories.map((category, index) => [category.id, postLists[index]]),
  );
  return { categories, postsByCategory };
}

export function NewsTabsBlock() {
  const { data } = useAsyncData("home-news", loadHomeNews);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const categories = data?.categories ?? [];
  const activeCategory =
    categories.find((category) => category.slug === selectedSlug) ?? categories[0];
  const activePosts = activeCategory
    ? (data?.postsByCategory[activeCategory.id] ?? [])
    : [];

  return (
    <div
      data-block="news-tabs"
      className="h-338 w-545 pr-50 mb:z-2 mb:h-617 mb:w-full mb:bg-[url(/assets/images/home/announcement/bg-news-panel--mb.webp)] mb:bg-cover mb:bg-center mb:bg-no-repeat mb:p-0"
    >
      <div className="h-full w-full mb:pt-108 mb:pr-[15.3125vw] mb:pl-[20.31640625vw]">
        {/* ===== Element: category-tabs ===== */}
        <div data-element="category-tabs" className="relative flex items-center justify-between mb:pr-[3vw]">
          <ul className="flex mb:gap-30">
            {categories.map((category) => {
              const isActive = category.id === activeCategory?.id;
              return (
                <li key={category.id}>
                  <button
                    type="button"
                    data-api-source="hub:categories"
                    onClick={() => setSelectedSlug(category.slug)}
                    className={`fs-22 min-w-99 cursor-pointer p-15 font-medium whitespace-nowrap transition-all duration-300 hover:text-primary mb:fs-27 ${
                      isActive
                        ? "bg-[url(/assets/images/home/announcement/bg-tab-active.png)] bg-size-[100%_100%] bg-center bg-no-repeat text-primary"
                        : "text-[#6d6d6d]"
                    }`}
                  >
                    {category.title}
                  </button>
                </li>
              );
            })}
          </ul>
          <Link
            href={buildSectionAnchor("news-list", NEWS_LIST_PATH)}
            title="Xem tổng hợp"
            className="fs-25 absolute top-1/2 right-[-5%] flex h-25 w-25 -translate-y-1/2 items-center justify-center rounded-full border-[2px] border-crimson font-medium text-crimson hover:transform-none hover:bg-crimson hover:text-white"
          >
            +
          </Link>
        </div>

        {/* ===== Element: post-list ===== */}
        <div data-element="post-list" className="mb:mt-20">
          {activeCategory && (
            // key đổi theo tab để chạy lại hiệu ứng hiện dần
            <div
              key={activeCategory.id}
              className="animate-[fade-in-up_0.5s_ease_forwards]"
            >
              <ul>
                {activePosts.map((post) => (
                  <li
                    key={post.id}
                    className="bg-[url(/assets/images/common/line-news.png)] bg-size-[100%] bg-bottom bg-no-repeat py-13 last:bg-none mb:bg-size-[--spacing(555)_1px]"
                  >
                    <Link
                      href={buildSectionAnchor("news-detail", buildNewsDetailPath(post))}
                      data-api-source="hub:posts"
                      className="fs-18 line-clamp-2 leading-[1.3] font-medium text-ellipsis text-black hover:text-link-hover mb:fs-23"
                    >
                      {post.title}
                    </Link>
                    <span data-api-source="hub:posts" className="fs-14 block text-[#494949] mb:fs-20">
                      {post.publishedAt}
                    </span>
                  </li>
                ))}
              </ul>
              {/* "Xem thêm": định vị theo khối có hiệu ứng ở trên, nằm dưới danh sách, canh phải */}
              <Link
                href={buildSectionAnchor(
                  "news-list",
                  buildNewsCategoryPath(activeCategory.slug),
                )}
                className="fs-19 absolute right-0 -bottom-20 block text-right text-black hover:text-link-hover hover:underline mb:fs-24"
              >
                Xem thêm
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
