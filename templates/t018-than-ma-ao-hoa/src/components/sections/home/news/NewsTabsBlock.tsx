"use client";

import { useState } from "react";

import { Pagination } from "@/components/ui/Pagination";
import { PostItem } from "@/components/ui/PostItem";
import { API_LIMITS } from "@/config/api.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getSdk } from "@/lib/sdk-client";
import { buildNewsCategoryPath } from "@/lib/urls";

/**
 * BLOCK/news/NewsTabsBlock — khối tin tức trang chủ (bản gốc: phần `bg-bgPost` của `News`).
 * Dùng chung cho cả bản desktop và mobile của NewsSection.
 *
 * Element (từ trên xuống):
 *   - category-tabs: mỗi chuyên mục một ô đỏ + ô "xem thêm" dẫn sang /tin-tuc/danh-muc/{slug}
 *   - post-list    : tối đa 5 tin của trang hiện tại
 *   - pagination   : phân trang (5 tin mỗi trang; block `pagination` của ui/Pagination)
 *
 * Dữ liệu:
 *   sdk.news.getHomeCategories()                       -> danh sách tab, tab đầu được chọn sẵn
 *   sdk.news.getPosts({ categoryId, limit: 100 })      -> toàn bộ tin của tab, cắt trang ở trình duyệt
 */

const PAGE_SIZE = API_LIMITS.homeNewsPageSize;

export function NewsTabsBlock() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  const { data: categoriesData } = useAsyncData("news-categories", () =>
    getSdk().news.getHomeCategories(),
  );
  const categories = categoriesData ?? [];
  const activeCategory =
    categories.find((category) => category.id === selectedCategoryId) ?? categories[0];

  const { data: postsData } = useAsyncData(
    activeCategory ? `news-posts:${activeCategory.id}` : null,
    () =>
      getSdk().news.getPosts({
        categoryId: activeCategory?.id,
        limit: API_LIMITS.postsPerCategory,
      }),
  );
  const posts = postsData ?? [];
  const pageCount = Math.max(Math.ceil(posts.length / PAGE_SIZE), 1);
  const visiblePosts = posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSelectCategory = (categoryId: number) => {
    setSelectedCategoryId(categoryId);
    setPage(1);
  };

  return (
    <div
      data-block="news-tabs"
      className="bg-surface-post text-ink w-685 pc:w-765 h-800 pc:h-755"
    >
      {/* ===== Element: category-tabs ===== */}
      <div data-element="category-tabs" className="text-white grid grid-cols-4">
        {categories.map((category) => (
          <button
            key={category.id}
            data-api-source="hub:categories"
            type="button"
            onClick={() => handleSelectCategory(category.id)}
            className={`${
              category.id === activeCategory?.id ? "bg-primary-active" : "bg-primary"
            } border-r flex justify-center items-end pb-16`}
          >
            {category.title}
          </button>
        ))}
        <a
          href={activeCategory ? buildNewsCategoryPath(activeCategory.slug) : "#"}
          aria-label="Xem thêm tin"
          className="bg-primary text-center flex justify-around py-10 pc:py-17"
        >
          <img
            className="object-contain aspect-[51/38]"
            src="/assets/images/home/news/btn-more.png"
            width={51}
            height={38}
            alt="Xem thêm"
          />
        </a>
      </div>
      <div className="border-t-[5px] border-line-soft" />

      {/* ===== Element: post-list ===== */}
      <div data-element="post-list" className="mt-6 h-[calc(100%_-_170px)] px-24">
        {visiblePosts.map((post) => (
          <PostItem key={post.id} post={post} />
        ))}
        <div className="px-24">
          <div className="border-t border-[#ebebeb]" />
        </div>
      </div>

      {/* ===== Element: pagination ===== */}
      <div className="my-40 flex justify-center">
        <Pagination count={pageCount} page={page} onChange={setPage} />
      </div>
    </div>
  );
}
