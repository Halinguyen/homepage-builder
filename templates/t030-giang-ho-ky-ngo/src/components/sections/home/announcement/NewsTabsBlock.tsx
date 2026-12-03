"use client";

import Link from "next/link";
import { useState } from "react";

import { API_LIMITS, NEWS_CATEGORY_IDS } from "@/config/api.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { formatDate } from "@/lib/format";
import { getSdk } from "@/lib/sdk-client";
import { buildNewsDetailPath, NEWS_LIST_PATH } from "@/lib/urls";
import type { Post } from "@/lib/vtvlive-sdk/index";

/**
 * BLOCK/announcement/NewsTabsBlock — khối tin tức 3 tab (bản gốc: `.news-block`).
 *
 * Element:
 *   - news-tabs : 3 nút tab Tin tức / Sự kiện / Hướng dẫn + nút "+" xem tổng hợp
 *   - news-list : danh sách tin của tab đang chọn (tiêu đề tối đa 2 dòng + ngày)
 *
 * Dữ liệu: mỗi tab gọi sdk.news.getPosts({ categoryId, limit: 20 }).
 * Cả 3 tab nạp song song ngay khi vào trang; lỗi/rỗng thì danh sách để trống.
 */

interface NewsTab {
  key: string;
  label: string;
  categoryId: number;
}

const NEWS_TABS: NewsTab[] = [
  { key: "news", label: "Tin tức", categoryId: NEWS_CATEGORY_IDS.news },
  { key: "events", label: "Sự kiện", categoryId: NEWS_CATEGORY_IDS.events },
  { key: "guides", label: "Hướng dẫn", categoryId: NEWS_CATEGORY_IDS.guides },
];

/** Nạp tin của một chuyên mục cho trang chủ. */
function useHomePosts(categoryId: number): Post[] {
  const { data } = useAsyncData(`home-posts:${categoryId}`, () =>
    getSdk().news.getPosts({ categoryId, limit: API_LIMITS.homeNewsPerTab }),
  );
  return data ?? [];
}

export function NewsTabsBlock() {
  const [activeTabKey, setActiveTabKey] = useState(NEWS_TABS[0].key);

  const postsByTab: Record<string, Post[]> = {
    news: useHomePosts(NEWS_CATEGORY_IDS.news),
    events: useHomePosts(NEWS_CATEGORY_IDS.events),
    guides: useHomePosts(NEWS_CATEGORY_IDS.guides),
  };
  const activePosts = postsByTab[activeTabKey];

  return (
    <div
      data-block="news-tabs"
      className="h-320 w-555 pr-50 pl-20 mb:mt-20 mb:h-auto mb:p-0"
    >
      <div className="h-full w-full">
        {/* ===== Element: news-tabs ===== */}
        <div className="relative flex items-center justify-between">
          <ul className="flex gap-30">
            {NEWS_TABS.map((tab) => {
              const isActive = tab.key === activeTabKey;
              return (
                <li key={tab.key}>
                  <button
                    type="button"
                    onClick={() => setActiveTabKey(tab.key)}
                    className={`fs-22 min-w-99 cursor-pointer p-15 font-medium transition-all duration-300 hover:text-tab-active mb:fs-27 ${
                      isActive
                        ? "bg-[url(/assets/images/home/announcement/bg-tab-active.png)] bg-size-[100%_100%] bg-center bg-no-repeat text-tab-active"
                        : "text-[#6d6d6d]"
                    }`}
                  >
                    {tab.label}
                  </button>
                </li>
              );
            })}
          </ul>
          <Link
            href={NEWS_LIST_PATH}
            title="Xem tổng hợp"
            className="fs-25 absolute top-1/2 right-0 flex h-25 w-25 -translate-y-1/2 items-center justify-center rounded-full border-[2px] border-crimson font-medium text-crimson hover:transform-none hover:bg-crimson hover:text-white"
          >
            +
          </Link>
        </div>

        {/* ===== Element: news-list ===== */}
        <div className="mb:mt-20">
          {/* key đổi theo tab để chạy lại hiệu ứng hiện dần */}
          <div key={activeTabKey} className="animate-[fade-in-up_0.5s_ease_forwards]">
            <ul className="scrollbar-home-news max-h-240 overflow-y-auto mb:max-h-260">
              {activePosts.map((post) => (
                <li
                  key={post.id}
                  className="bg-[url(/assets/images/common/line-news.png)] bg-size-[--spacing(400)_--spacing(2)] bg-bottom bg-no-repeat py-13 last:bg-none mb:bg-size-[--spacing(555)_1px]"
                >
                  <Link
                    data-api-source="hub:posts"
                    href={buildNewsDetailPath(post)}
                    className="fs-18 line-clamp-2 leading-[1.3] font-medium text-ellipsis text-black hover:transform-none hover:text-link-hover hover:filter-none mb:fs-23"
                  >
                    {post.title}
                  </Link>
                  <span data-api-source="hub:posts" className="fs-14 block text-[#494949] mb:fs-20">
                    {formatDate(post.publishedAt || post.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
            {/*
              Link "Xem thêm": định vị tuyệt đối theo khối có hiệu ứng ở trên
              (animation giữ lại transform nên khối đó là mốc định vị),
              nằm ngay dưới danh sách: canh trái ở desktop, canh phải ở mobile.
            */}
            <Link
              href={NEWS_LIST_PATH}
              className="fs-19 absolute -bottom-20 left-0 block text-right text-black hover:text-link-hover hover:underline mb:fs-24 mb:right-0 mb:left-auto"
            >
              Xem thêm
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
