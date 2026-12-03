"use client";

import Link from "next/link";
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
import type { Category } from "@/lib/vtvlive-sdk/index";

/**
 * BLOCK/announcement/NewsTabsBlock — khối tin tức theo tab trong khung (bản gốc: `.section2 .news-block`).
 *
 * Element:
 *   - category-tabs : mỗi chuyên mục một tab (gạch chân khi chọn) + icon "xem tất cả"
 *   - post-list     : 4 tin mới nhất của tab đang chọn (tiêu đề tối đa 2 dòng + ngày)
 *   - link "Xem thêm" góc dưới phải, mở trang /tin-tuc/danh-muc/{slug} đúng chuyên mục
 *
 * Luồng dữ liệu (giống HomeController.Index):
 *   1. sdk.news.getCategories()
 *   2. với MỖI chuyên mục: sdk.news.getPosts({ categoryId, limit: 4 })
 * Chưa có chuyên mục nào thì hiện dòng "Không có dữ liệu tab nào!".
 */

/** Chuyên mục kèm danh sách tin đã nạp. */
async function loadHomeNewsTabs(): Promise<Category[]> {
  const sdk = getSdk();
  const categories = await sdk.news.getCategories();
  return Promise.all(
    categories.map(async (category) => {
      try {
        const posts = await sdk.news.getPosts({
          categoryId: category.id,
          limit: API_LIMITS.homeNewsPerTab,
        });
        return { ...category, posts };
      } catch (error: unknown) {
        console.error(`[NewsTabsBlock] Lỗi nạp tin chuyên mục ${category.id}:`, error);
        return category;
      }
    }),
  );
}

export function NewsTabsBlock() {
  const { data, status } = useAsyncData("home-news-tabs", loadHomeNewsTabs);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const tabs = data ?? [];
  const activeTab = tabs.find((tab) => tab.slug === selectedSlug) ?? tabs[0];

  return (
    <div
      data-block="news-tabs"
      className="h-525 w-519 bg-[url(/assets/images/home/announcement/frame-panel.png)] bg-cover bg-center bg-no-repeat px-30 py-80 mb:h-632 mb:w-752 mb:bg-[url(/assets/images/home/announcement/frame-panel--mb.png)] mb:pt-60 mb:pr-70 mb:pb-60 mb:pl-66"
    >
      {/* ===== Element: category-tabs ===== */}
      <div
        data-element="category-tabs"
        className="mb-20 flex items-center justify-center gap-30 mb:justify-between">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-api-source="hub:categories"
            title={tab.title}
            onClick={() => setSelectedSlug(tab.slug)}
            className={`relative cursor-pointer pb-5 text-[0.9vw] font-medium text-cyan transition-all duration-300 ease-[ease] after:absolute after:bottom-0 after:left-0 after:h-3 after:bg-cyan after:transition-all after:duration-300 after:content-[''] mb:text-[2.7760416667vw] ${
              tab.id === activeTab?.id ? "after:w-full" : "after:w-0"
            }`}
          >
            {tab.title}
          </button>
        ))}
        {tabs.length > 0 && (
          <div>
            <Link href={NEWS_LIST_PATH} title="Xem tất cả tin">
              {/* Icon nhỏ kích thước thật của ảnh, không co giãn (giống bản gốc) */}
              <img
                src="/assets/images/home/announcement/icon-news-more.png"
                alt=""
                className="inline max-w-none align-baseline"
              />
            </Link>
          </div>
        )}
        {status !== "loading" && tabs.length === 0 && (
          <p className="text-black">Không có dữ liệu tab nào!</p>
        )}
      </div>

      {/* ===== Element: post-list ===== */}
      {activeTab && (
        <div
          data-element="post-list"
          className="relative h-319 w-full mb:h-452"
        >
          <ul>
            {activeTab.posts.map((post) => (
              <li
                key={post.id}
                className="relative py-10 before:absolute before:bottom-0 before:left-0 before:block before:h-3 before:w-full before:bg-[url(/assets/images/common/line-divider.png)] before:bg-contain before:bg-center before:bg-no-repeat before:content-[''] last:before:hidden mb:py-20 mb:before:bg-cover"
              >
                <Link
                  href={buildNewsDetailPath(post)}
                  data-api-source="hub:posts"
                  title={post.title}
                  className="mb-5 line-clamp-2 text-[0.9vw] leading-[1.4] text-white hover:text-[#d9f06a] mb:text-[3.0854166667vw]"
                >
                  {post.title}
                </Link>
                <span data-api-source="hub:posts" className="fs-16 text-cyan opacity-80">
                  {formatPublishedAt(post.publishedAt)}
                </span>
              </li>
            ))}
          </ul>
          <Link
            href={buildNewsCategoryPath(activeTab.slug)}
            title="Xem thêm"
            className="fs-18 absolute right-10 bottom-0 text-cyan transition-all duration-300 ease-[ease] hover:text-white hover:[transform:translate(0.2604166667vw)] mb:fs-26 mb:right-0"
          >
            Xem thêm
          </Link>
        </div>
      )}
    </div>
  );
}
