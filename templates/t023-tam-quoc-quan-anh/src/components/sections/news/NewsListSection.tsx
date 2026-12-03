"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

import { Pagination } from "@/components/ui/Pagination";
import { API_LIMITS } from "@/config/api.config";
import { RETURN_TO, RETURN_TO_STORAGE_KEY } from "@/content/navigation";
import { SECTION_IDS } from "@/content/sections";
import { useAsyncData } from "@/hooks/useAsyncData";
import {
  countPages,
  formatNewsShortDate,
  paginate,
  sortNewsLikeOriginal,
} from "@/lib/news";
import { getSdk } from "@/lib/sdk-client";
import {
  buildNewsCategoryPath,
  buildNewsDetailPath,
  buildPagePath,
  HOME_PATH,
  NEWS_LIST_PATH,
} from "@/lib/urls";
import type { Category } from "@/lib/vtvlive-sdk/index";
import { useNews } from "@/providers/NewsProvider";

import { MOBILE_MEDIA, type SectionProps } from "../section-props";

/**
 * SECTION/NEWS/NewsListSection — nội dung trang danh sách tin
 * (bản gốc: `components/tintuc/Contents.tsx`).
 * Route: /tin-tuc (chuyên mục đầu tiên) và /tin-tuc/danh-muc/{slug}; phân trang bằng `?page=N`.
 *
 * Block:
 *   - category-tabs : tab chuyên mục (dùng chung danh sách chuyên mục với trang chủ qua NewsProvider)
 *   - post-list     : 4 tin mỗi trang — nhãn chuyên mục, tiêu đề, mô tả, ngày MM/DD
 *   - pagination    : Pagination, dán ở đáy khung
 *   - nút "Quay lại": về trang chủ nếu người dùng đi từ trang chủ sang
 *
 * Dữ liệu: sdk.news.getPosts({ categoryId, limit: 10000 }) nạp toàn bộ tin của
 * chuyên mục rồi phân trang ngay trên trình duyệt (API_LIMITS.newsListPageSize tin / trang).
 * Chuyên mục đang chọn lấy từ slug trên URL (không có thì chuyên mục đầu); bấm tab hoặc
 * đổi trang chỉ đổi URL bằng history.pushState nên không tải lại trang.
 * Vào trang: tự cuộn xuống section này (bỏ qua banner).
 */

const NEWS_DIR = "/assets/images/news";
const COMMON_DIR = "/assets/images/common";
/** Chờ layout ổn định rồi mới cuộn tới nội dung. */
const ENTER_SCROLL_DELAY_MS = 200;
/** Vị trí slug chuyên mục trong pathname `/tin-tuc/danh-muc/{slug}` sau khi tách theo "/". */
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

/** Chuyên mục khớp slug/id trên URL; không có slug hoặc không khớp thì lấy chuyên mục đầu tiên. */
function resolveActiveCategory(
  categories: Category[],
  slugFromUrl: string | undefined,
): Category | undefined {
  return (
    categories.find(
      (category) => category.slug === slugFromUrl || String(category.id) === slugFromUrl,
    ) ?? categories[0]
  );
}

export function NewsListSection({ sectionRef }: SectionProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { categories, setActiveTab } = useNews();
  const backgroundRef = useRef<HTMLElement | null>(null);

  const slugFromUrl = readCategorySlug(pathname);
  const activeCategory = resolveActiveCategory(categories, slugFromUrl);
  const activeTab = activeCategory?.slug ?? "";
  const basePath = slugFromUrl ? buildNewsCategoryPath(slugFromUrl) : NEWS_LIST_PATH;

  const { data: loadedPosts } = useAsyncData(
    activeCategory ? `news-list:${activeCategory.id}` : null,
    () =>
      getSdk().news.getPosts({
        categoryId: activeCategory?.id,
        limit: API_LIMITS.newsListFetch,
        hotFirst: false,
      }),
  );
  const allPosts = sortNewsLikeOriginal(loadedPosts ?? []);
  const totalPages = countPages(allPosts.length, API_LIMITS.newsListPageSize);
  const requestedPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const currentPage = Number.isNaN(requestedPage)
    ? 1
    : Math.min(Math.max(requestedPage, 1), totalPages);
  const pagePosts = paginate(allPosts, currentPage, API_LIMITS.newsListPageSize);

  // Vào trang: cuộn tới nội dung.
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      backgroundRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
        inline: "start",
      });
    }, ENTER_SCROLL_DELAY_MS);
    return () => window.clearTimeout(timeoutId);
  }, []);

  /** Đổi chuyên mục: đổi URL không tải lại trang, tự về trang 1; nhớ lựa chọn cho trang chủ. */
  const handleSelectCategory = (category: Category) => {
    setActiveTab(category.slug);
    window.history.pushState(null, "", buildNewsCategoryPath(category.slug || category.id));
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    window.history.pushState(null, "", buildPagePath(basePath, page));
  };

  /** Nút "Quay lại": chỉ có tác dụng khi người dùng đi từ trang chủ / trang tin sang. */
  const handleBack = () => {
    if (localStorage.getItem(RETURN_TO_STORAGE_KEY)) router.push(HOME_PATH);
  };

  const rememberComingFromNewsList = () => {
    localStorage.setItem(RETURN_TO_STORAGE_KEY, RETURN_TO.newsList);
  };

  return (
    <section id={SECTION_IDS.newsList} ref={sectionRef} data-section="news-list">
      <div className="relative pc:h-1080 h-1051 flex items-center justify-center">
        {/* Ảnh nền */}
        <picture ref={backgroundRef}>
          <source media={MOBILE_MEDIA} srcSet={`${COMMON_DIR}/bg-news--mb.jpg`} />
          <img src={`${COMMON_DIR}/bg-news.png`} className="w-full" alt="" />
        </picture>

        {/* Nút Quay lại */}
        <picture onClick={handleBack}>
          <source media={MOBILE_MEDIA} srcSet={`${NEWS_DIR}/btn-back--mb.png`} />
          <img
            src={`${NEWS_DIR}/btn-back.png`}
            className="object-contain absolute pc:top-120 top-180 right-35 cursor-pointer z-1"
            alt="Quay lại"
          />
        </picture>

        <div className="pc:w-1054 mx-auto absolute pc:top-86 top-240 w-full flex flex-col items-center">
          {/* Tiêu đề section */}
          <picture data-element="section-title" className="animate-title-bob">
            <source media={MOBILE_MEDIA} srcSet={`${COMMON_DIR}/title-news--mb.png`} />
            <img
              src={`${COMMON_DIR}/title-news.png`}
              className="object-contain"
              alt="Tin tức sự kiện"
            />
          </picture>

          <div className="mx-auto h-full w-full flex justify-center items-center">
            <div className=" relative w-full h-full text-[#442405] ">
              {/* ===== Block: category-tabs ===== */}
              <ul
                data-block="category-tabs"
                className="max-w-633 mx-auto pc:mt-0 mt-28 shrink-0 fs-32 leading-[1.2] *:font-fz-evil-empire *:font-medium items-center flex flex-row justify-between "
              >
                {categories.map((category) => {
                  const isActive = activeTab === category.slug;
                  return (
                    <li
                      key={category.id}
                      className={`relative pc:p-40 p-32 bg-no-repeat bg-center bg-contain ${
                        isActive ? "text-white" : "text-[#393939]"
                      }`}
                      style={
                        isActive
                          ? { backgroundImage: `url(${NEWS_DIR}/bg-tab-active.png)` }
                          : undefined
                      }
                    >
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => handleSelectCategory(category)}
                        className="relative"
                      >
                        <span data-api-source="hub:categories" className="-left-10 top-4 relative">/{category.title}/</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* ===== Block: post-list ===== */}
              <div
                data-block="post-list"
                className="mt-30 w-full fs-24 leading-post-list overflow-y-auto h-full pc:h-700 min-h-600 overflow-x-hidden pc:max-w-full max-w-633 mx-auto"
              >
                <ul className="">
                  {pagePosts.map((post) => (
                    <li
                      key={post.id}
                      className="font-semibold fs-20 border-b border-[#606060]  pc:py-24 py-16 pc:fs-27 "
                    >
                      <Link
                        href={buildNewsDetailPath(post)}
                        onClick={rememberComingFromNewsList}
                        className="flex justify-between"
                      >
                        <div className="flex items-center gap-24 group">
                          {/* Nhãn chuyên mục: đổi ảnh khi rê chuột */}
                          <div className="relative shrink-0">
                            <img
                              src={`${NEWS_DIR}/icon-post.png`}
                              className="object-contain group-hover:hidden"
                              alt=""
                            />
                            <img
                              src={`${NEWS_DIR}/icon-post-hover.png`}
                              className="object-contain hidden group-hover:block"
                              alt=""
                            />
                            <span data-api-source="hub:categories" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-white fs-20 leading-28 font-fz-evil-empire">
                              /{activeCategory?.title ?? ""}/
                            </span>
                          </div>
                          <div data-api-source="hub:posts" className="">
                            <p className="pc:line-clamp-2 line-clamp-1 mb-16 group-hover:text-[#c72121]">
                              {post.title}
                            </p>
                            <p className="pc:line-clamp-2 line-clamp-1 fs-20 leading-28">{post.desc}</p>
                          </div>
                        </div>
                        <span data-api-source="hub:posts" className="mt-4 inline-block fs-16 leading-24 pc:fs-20 pc:leading-28 text-[#494949]">
                          {formatNewsShortDate(post.createdAt)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* ===== Block: pagination ===== */}
          <div className="absolute bottom-[10%] text-red left-0 w-full flex items-center justify-center">
            <Pagination
              totalPages={totalPages}
              currentPage={currentPage}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
