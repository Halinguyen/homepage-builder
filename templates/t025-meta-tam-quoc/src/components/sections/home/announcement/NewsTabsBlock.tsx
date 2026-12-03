"use client";

import { useState } from "react";

import { API_LIMITS } from "@/config/api.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { formatPublishedAt } from "@/lib/format";
import { getSdk } from "@/lib/sdk-client";
import {
  buildNewsCategoryPath,
  buildNewsDetailPath,
  NEWS_LIST_PATH,
} from "@/lib/urls";

/**
 * BLOCK/announcement/NewsTabsBlock — khối tin tức theo tab (bản gốc: `.section-2 .news-block`).
 *
 * Element:
 *   - category-tabs: thanh tab chuyên mục (sinh từ API) + nút "+" tới trang tin
 *   - post-list    : tối đa 4 tin của tab đang chọn (tiêu đề tối đa 2 dòng + ngày giờ)
 *                 và link "Xem thêm" mở trang tin đúng chuyên mục. Danh sách dài hơn
 *                 khung thì cuộn dọc (bản gốc bật/tắt cuộn bằng JS, kết quả như nhau)
 *
 * Dữ liệu: MỘT lời gọi sdk.news.getHomeCategories(4) trả về mọi chuyên mục kèm bài.
 * Tab đầu tiên được chọn sẵn. Không có chuyên mục nào thì hiện thông báo.
 */

export function NewsTabsBlock() {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const { data, status } = useAsyncData("home-categories", () =>
    getSdk().news.getHomeCategories(API_LIMITS.homeNewsPerTab),
  );
  const categories = data ?? [];
  const activeCategory =
    categories.find((category) => category.slug === selectedSlug) ?? categories[0];

  return (
    <div data-block="news-tabs" className="w-426 bg-news-panel mb:w-full">
      {/* ===== Element: category-tabs (mobile: margin dưới giữ giá trị vw của desktop như bản gốc) ===== */}
      <div
        data-element="category-tabs"
        className="relative mb-20 flex h-70 w-full items-end bg-[url(/assets/images/home/announcement/bg-tab-bar.jpg)] bg-cover bg-no-repeat px-20 mb:mb-[1.0416666667vw] mb:h-60"
      >
        {categories.map((category) => {
          const isActive = category.id === activeCategory?.id;
          return (
            <button
              key={category.id}
              type="button"
              data-api-source="hub:categories"
              title={category.title}
              onClick={() => setSelectedSlug(category.slug)}
              className={`fs-21 relative h-44 cursor-pointer px-10 lh-44 font-medium transition-all duration-300 ease-[ease] hover:bg-news-panel hover:text-tab-ink mb:fs-29 mb:h-48 mb:px-20 mb:lh-48 ${
                isActive ? "bg-news-panel text-tab-ink" : "text-white"
              }`}
            >
              {category.title}
            </button>
          );
        })}
        {status !== "loading" && categories.length === 0 && (
          <p>Không có dữ liệu tab nào!</p>
        )}
        {categories.length > 0 && (
          <div>
            <a
              href={NEWS_LIST_PATH}
              title="Xem thêm"
              className="fs-18 absolute top-37 right-34 block h-18 w-18 rounded-[--spacing(30)] border border-white text-center lh-18 text-white hover:bg-news-panel hover:text-tab-ink mb:fs-24 mb:top-1/2 mb:right-20 mb:h-28 mb:w-28 mb:-translate-y-1/2 mb:lh-28"
            >
              +
            </a>
          </div>
        )}
      </div>

      {/* ===== Element: post-list ===== */}
      {activeCategory && (
        <div
          data-element="post-list"
          className="relative h-350 w-full overflow-y-auto px-20 mb:h-auto mb:min-h-400 mb:pb-20"
        >
          <ul>
            {activeCategory.posts.map((post) => (
              <li
                key={post.id}
                className="relative py-10 before:absolute before:bottom-0 before:left-0 before:block before:h-[1px] before:w-full before:bg-[url(/assets/images/common/line-divider.png)] before:bg-contain before:bg-center before:bg-no-repeat before:content-[''] last:before:hidden mb:py-20 mb:before:bg-cover"
              >
                <a
                  href={buildNewsDetailPath(post)}
                  data-api-source="hub:posts"
                  title={post.title}
                  className="fs-20 mb-5 line-clamp-2 leading-[1.4] text-black hover:text-tab-ink mb:fs-26"
                >
                  {post.title}
                </a>
                <span data-api-source="hub:posts" className="fs-16 text-muted opacity-80">
                  {formatPublishedAt(post.publishedAt)}
                </span>
              </li>
            ))}
          </ul>
          <a
            href={buildNewsCategoryPath(activeCategory.slug)}
            title="Xem thêm"
            className="fs-18 absolute right-30 bottom-30 text-black transition-all duration-300 ease-[ease] hover:[transform:translate(calc(var(--spacing)*5))] hover:text-muted mb:fs-15 mb:right-20 mb:bottom-[1.5625vw]"
          >
            Xem thêm
          </a>
        </div>
      )}
    </div>
  );
}
