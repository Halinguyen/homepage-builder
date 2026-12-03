import Link from "next/link";

import { API_LIMITS } from "@/config/api.config";
import { formatDate } from "@/lib/format";
import { buildNewsDetailPath, buildSectionAnchor, NEWS_LIST_PATH } from "@/lib/urls";
import type { Category, Post } from "@/lib/vtvlive-sdk/index";

/**
 * BLOCK/announcement/NewsTabsBlock — tab chuyên mục + danh sách tin của tab đang chọn
 * (bản gốc: `news/NewsTabs.tsx` + `news/NewsList.tsx`).
 * Component thuần hiển thị: dữ liệu và tab đang chọn do AnnouncementSection quản lý.
 *
 * Block `news-tabs` gồm 2 element:
 *   - category-tabs: hàng nút chuyên mục + nút tròn "+" sang trang tin
 *   - post-list    : tối đa 4 tin (tiêu đề 1 dòng + ngày giờ đăng)
 */
interface NewsTabsBlockProps {
  categories: Category[];
  activeSlug: string;
  onSelectCategory: (slug: string) => void;
  posts: Post[];
  /** Class khoảng cách của danh sách (khác nhau giữa desktop và mobile). */
  listClassName: string;
}

export function NewsTabsBlock({
  categories,
  activeSlug,
  onSelectCategory,
  posts,
  listClassName,
}: NewsTabsBlockProps) {
  return (
    <div data-block="news-tabs">
      {/* ===== Element: category-tabs ===== */}
      <div data-element="category-tabs" className="flex w-full items-center justify-between">
        <ul className="flex flex-1 items-center gap-60 fs-18 leading-28 *:font-medium *:text-white">
          {categories.map((category) => (
            <li key={category.id} className="relative">
              <button
                type="button"
                className={`transition-colors hover:text-primary ${
                  activeSlug === category.slug ? "text-primary" : ""
                }`}
                data-api-source="hub:categories"
                onClick={() => onSelectCategory(category.slug)}
              >
                {category.title}
              </button>
            </li>
          ))}
        </ul>

        <Link
          href={buildSectionAnchor("news-list", NEWS_LIST_PATH)}
          className="ml-16 flex h-24 w-24 items-center justify-center rounded-full bg-primary fs-16 leading-none font-bold text-white"
          aria-label="Xem tin tức"
        >
          <span className="translate-y-[-1px]">+</span>
        </Link>
      </div>

      {/* ===== Element: post-list ===== */}
      <div data-element="post-list" className={listClassName}>
        <ul className="list-disc marker:text-primary">
          {posts.slice(0, API_LIMITS.homeNews).map((post) => (
            <li
              data-element="post-item"
              className="border-b border-b-[#ef6258] py-20 last:border-b-0"
              key={post.id}
            >
              <Link
                href={buildSectionAnchor("news-detail", buildNewsDetailPath(post))}
                className="line-clamp-1 fs-18 leading-28 text-maroon"
              >
                <p>{post.title ?? ""}</p>
              </Link>
              <div className="flex items-center justify-between fs-14 leading-20">
                <span data-api-source="hub:posts" className="text-[#747474]">{formatDate(post.createdAt)}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
