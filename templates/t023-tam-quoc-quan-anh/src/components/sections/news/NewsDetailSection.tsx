"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";

import { API_LIMITS } from "@/config/api.config";
import { RETURN_TO, RETURN_TO_STORAGE_KEY } from "@/content/navigation";
import { SECTION_IDS } from "@/content/sections";
import { useAsyncData } from "@/hooks/useAsyncData";
import { formatNewsDateTime, sortNewsLikeOriginal } from "@/lib/news";
import { sanitizeCmsHtml } from "@/lib/sanitize-html";
import { getSdk } from "@/lib/sdk-client";
import {
  buildNewsCategoryPath,
  buildNewsDetailPath,
  HOME_PATH,
  NEWS_LIST_PATH,
} from "@/lib/urls";
import type { Post } from "@/lib/vtvlive-sdk/index";
import { useNews } from "@/providers/NewsProvider";

import { MOBILE_MEDIA, type SectionProps } from "../section-props";

/**
 * SECTION/NEWS/NewsDetailSection — nội dung trang chi tiết tin, route "/tin-tuc/{slug}"
 * (bản gốc: `components/tintuc/NewsDetail.tsx`).
 *
 * Block:
 *   - post-content : tiêu đề, ngày giờ, nội dung HTML từ CMS (cuộn trong khung cao 500px)
 *   - related-posts: "TIN KHÁC" — tối đa 3-4 tin cùng chuyên mục, bỏ tin đang xem
 *   - nút "Quay lại": về trang chủ nếu đi từ trang chủ, ngược lại về danh sách tin (chuyên mục đang chọn)
 *
 * Dữ liệu:
 *   1. sdk.news.getPost(slug) -> bài viết
 *   2. sdk.news.getPosts({ categoryId, limit: 4 }) -> lọc bỏ bài hiện tại
 * Vào trang: tự cuộn xuống section này (bỏ qua banner).
 */

const NEWS_DIR = "/assets/images/news";
const COMMON_DIR = "/assets/images/common";
const ENTER_SCROLL_DELAY_MS = 200;

interface NewsDetailSectionProps extends SectionProps {
  /** Slug bài viết lấy từ URL. */
  slug: string;
}

interface PostWithRelated {
  post: Post;
  relatedPosts: Post[];
}

/** Nạp bài viết và các tin khác cùng chuyên mục. `null` nếu không có bài. */
async function loadPostWithRelated(slug: string): Promise<PostWithRelated | null> {
  const sdk = getSdk();
  const post = await sdk.news.getPost(slug);
  if (!post) return null;

  try {
    const categoryPosts = await sdk.news.getPosts({
      categoryId: post.categoryId,
      limit: API_LIMITS.newsDetailRelatedFetch,
      hotFirst: false,
    });
    const relatedPosts = sortNewsLikeOriginal(categoryPosts).filter(
      (item) => item.id !== post.id,
    );
    return { post, relatedPosts };
  } catch (error: unknown) {
    console.warn("Không nạp được danh sách tin khác:", error);
    return { post, relatedPosts: [] };
  }
}

export function NewsDetailSection({ sectionRef, slug }: NewsDetailSectionProps) {
  const router = useRouter();
  const { activeTab } = useNews();
  const backgroundRef = useRef<HTMLElement | null>(null);

  const { data } = useAsyncData(`news-detail:${slug}`, () => loadPostWithRelated(slug));
  const post = data?.post ?? null;
  const relatedPosts = data?.relatedPosts ?? [];

  const rawContent = post?.content ?? "";
  const contentHtml = useMemo(
    () => (rawContent ? sanitizeCmsHtml(rawContent) : ""),
    [rawContent],
  );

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

  const handleBack = () => {
    const cameFromHome = localStorage.getItem(RETURN_TO_STORAGE_KEY) === RETURN_TO.home;
    router.push(
      cameFromHome ? HOME_PATH : activeTab ? buildNewsCategoryPath(activeTab) : NEWS_LIST_PATH,
    );
  };

  return (
    <section id={SECTION_IDS.newsDetail} ref={sectionRef} data-section="news-detail">
      <div className="relative pc:h-1080 h-1300 flex items-center justify-center">
        {/* Ảnh nền (phủ kín khung) */}
        <picture ref={backgroundRef} className="h-full">
          <source media={MOBILE_MEDIA} srcSet={`${COMMON_DIR}/bg-news--mb.jpg`} />
          <img
            src={`${COMMON_DIR}/bg-news.png`}
            className="w-full h-full !object-cover"
            alt=""
          />
        </picture>

        {/* Nút Quay lại */}
        <picture onClick={handleBack}>
          <source media={MOBILE_MEDIA} srcSet={`${NEWS_DIR}/btn-back--mb.png`} />
          <img
            src={`${NEWS_DIR}/btn-back.png`}
            className="object-contain absolute pc:top-120 top-280 right-35 cursor-pointer z-1"
            alt="Quay lại"
          />
        </picture>

        <div className="pc:w-1400 pc:max-w-full max-w-700 mx-auto absolute pc:top-86 top-350 w-full flex flex-col items-center">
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
            <div className="relative w-full h-full">
              {/* ===== Block: post-content ===== */}
              <div
                data-block="post-content"
                className="mt-8 pc:mt-40 w-full overflow-y-auto h-500 overflow-x-hidden scrollbar-content"
              >
                {post && (
                  <>
                    <h1 data-api-source="hub:posts" className="font-bold fs-33 text-center text-[#606060] whitespace-nowrap font-fz-evil-empire">
                      {post.title}
                    </h1>
                    <p data-api-source="hub:posts" className="fs-22 text-center text-[#606060] mt-20 mb-38">
                      {formatNewsDateTime(post.createdAt)}
                    </p>
                    {/* Nội dung HTML từ CMS, đã làm sạch bằng sanitizeCmsHtml() */}
                    <div
                      data-api-source="hub:posts"
                      className="fs-22 text-[#000000] px-8"
                      dangerouslySetInnerHTML={{ __html: contentHtml }}
                    ></div>
                  </>
                )}
              </div>

              {/* ===== Block: related-posts ===== */}
              <div data-block="related-posts" className="mt-16">
                <h3 className="font-bold fs-24 mb-0 border-b border-[#d9d9d9] pb-8 uppercase text-[#1d1d1d]">
                  TIN KHÁC
                </h3>
                {relatedPosts.map((item) => (
                  <div key={item.id} className="py-8 border-b border-[#e5e5e5] last:border-b-0">
                    <Link
                      href={buildNewsDetailPath(item)}
                      data-api-source="hub:posts"
                      className="hover:text-[#c72121] line-clamp-2 fs-24 text-[#1d1d1d]"
                    >
                      <p>{item.title}</p>
                    </Link>
                    <div data-api-source="hub:posts" className="fs-18 text-[#747474] mt-8">
                      <span className="">{formatNewsDateTime(item.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
