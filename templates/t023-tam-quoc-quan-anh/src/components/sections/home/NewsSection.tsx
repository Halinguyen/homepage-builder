"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { API_LIMITS } from "@/config/api.config";
import { RETURN_TO, RETURN_TO_STORAGE_KEY } from "@/content/navigation";
import { SECTION_IDS } from "@/content/sections";
import { useAsyncData } from "@/hooks/useAsyncData";
import { formatNewsShortDate, sortNewsLikeOriginal } from "@/lib/news";
import { getSdk } from "@/lib/sdk-client";
import {
  buildNewsCategoryPath,
  buildNewsDetailPath,
  NEWS_LIST_PATH,
  toSafeUrl,
} from "@/lib/urls";
import { useNews } from "@/providers/NewsProvider";

import { ClientOnly } from "@/components/ui/ClientOnly";

import { MOBILE_MEDIA, type SectionProps } from "../section-props";

/**
 * SECTION/HOME/NewsSection — "Tin Tức Sự Kiện" ở trang chủ (bản gốc: `New-page.tsx`, id "new").
 *
 * Block:
 *   - banner-slider : slider banner (tất cả slide từ sdk.slides.getSlides()),
 *                     tự chạy 3s; mobile có hàng chấm phân trang phía trên.
 *   - news-tabs     : element `category-tabs` (tab chuyên mục, sdk.news.getHomeCategories(),
 *                     kèm nút "xem tất cả" sang /tin-tuc/danh-muc/{slug}) và element `post-list`
 *                     (5 tin của chuyên mục đang chọn, sdk.news.getPosts({ categoryId, limit: 5 }),
 *                     mỗi dòng: tiêu đề + ngày MM/DD).
 *
 * Desktop: ảnh nhân vật bên trái, khung giấy bên phải chứa slider + tab + danh sách.
 * Khi quay lại từ trang tin (đã ghi nhớ trong localStorage) thì tự cuộn tới section này.
 */

const ASSET_DIR = "/assets/images/home/news";
const COMMON_DIR = "/assets/images/common";
const SLIDER_AUTOPLAY_MS = 3000;
/** Chờ layout ổn định rồi mới cuộn tới section khi quay lại từ trang tin. */
const RETURN_SCROLL_DELAY_MS = 200;

/** Ghi nhớ rằng người dùng rời trang chủ để sang trang tin. */
function rememberComingFromHome(): void {
  localStorage.setItem(RETURN_TO_STORAGE_KEY, RETURN_TO.home);
}

export function NewsSection({ sectionRef }: SectionProps) {
  const { categories, slides, activeTab, setActiveTab, activeCategory } = useNews();
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const swiperRef = useRef<SwiperInstance | null>(null);
  const backgroundRef = useRef<HTMLElement | null>(null);

  const { data: posts } = useAsyncData(
    activeCategory ? `home-news:${activeCategory.id}` : null,
    () =>
      getSdk().news.getPosts({
        categoryId: activeCategory?.id,
        limit: API_LIMITS.homeNews,
        hotFirst: false,
      }),
  );
  const newsItems = sortNewsLikeOriginal(posts ?? []).slice(0, API_LIMITS.homeNews);

  // Quay lại từ trang tin: cuộn tới section rồi xoá ghi nhớ.
  useEffect(() => {
    if (!localStorage.getItem(RETURN_TO_STORAGE_KEY)) return;
    const timeoutId = window.setTimeout(() => {
      backgroundRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
        inline: "start",
      });
      localStorage.removeItem(RETURN_TO_STORAGE_KEY);
    }, RETURN_SCROLL_DELAY_MS);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const handleSelectSlide = (index: number) => {
    swiperRef.current?.slideTo(index);
    setActiveSlideIndex(index);
  };

  return (
    <section id={SECTION_IDS.news} ref={sectionRef} data-section="news">
      <div className="pc:h-1080 h-1150 relative">
        {/* Ảnh nền */}
        <picture ref={backgroundRef}>
          <source media={MOBILE_MEDIA} srcSet={`${COMMON_DIR}/bg-news--mb.jpg`} />
          <img className="object-contain" src={`${COMMON_DIR}/bg-news.png`} alt="" />
        </picture>

        <div className="absolute top-200 pc:top-90 left-0 w-full">
          <div className="flex">
            {/* Ảnh nhân vật bên trái (desktop) */}
            <div className="shrink-0 pc:block hidden">
              <img className="object-contain" src={`${ASSET_DIR}/img-news-character.png`} alt="" />
            </div>

            <div className="grow relative -top-0 flex justify-center pc:pr-196 flex-col h-full items-center">
              {/* Tiêu đề section */}
              <picture data-element="section-title" className="animate-title-bob">
                <source media={MOBILE_MEDIA} srcSet={`${COMMON_DIR}/title-news--mb.png`} />
                <img
                  className="object-contain"
                  src={`${COMMON_DIR}/title-news.png`}
                  alt="Tin tức sự kiện"
                />
              </picture>

              <div className="relative pc:w-auto w-768 pc:px-0 px-64 pc:mt-0 mt-28">
                {/* Khung giấy (desktop): ảnh này quyết định kích thước vùng nội dung */}
                <div className="pc:block hidden">
                  <img className="object-contain" src={`${ASSET_DIR}/frame-news.png`} alt="" />
                </div>

                <div className="relative pc:absolute w-full pc:left-2 pc:top-0 pc:px-58 pc:py-34">
                  {/* ===== Block: banner-slider ===== */}
                  <div data-block="banner-slider" className="w-full">
                    <div className="pc:hidden pagination flex items-center justify-end gap-25 z-10 cursor-pointer mb-20">
                      {slides.map((slide, index) => (
                        <span
                          key={slide.image + index}
                          className={index === activeSlideIndex ? "banner-dot-active" : "banner-dot"}
                          onClick={() => handleSelectSlide(index)}
                        ></span>
                      ))}
                    </div>
                    <ClientOnly>
                    <Swiper
                      initialSlide={0}
                      autoplay={{ delay: SLIDER_AUTOPLAY_MS }}
                      grabCursor={true}
                      className="h-full w-full overflow-hidden"
                      loop={true}
                      spaceBetween={10}
                      slidesPerView={1}
                      modules={[Autoplay]}
                      onSwiper={(swiper) => {
                        swiperRef.current = swiper;
                      }}
                      onSlideChange={(swiper) => setActiveSlideIndex(swiper.realIndex)}
                    >
                      {slides.map((slide, index) => (
                        <SwiperSlide key={slide.image + index}>
                          <a
                            href={toSafeUrl(slide.link)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative"
                          >
                            <img data-api-source="hub:slides" className="object-contain" src={slide.image} alt={slide.title} />
                          </a>
                        </SwiperSlide>
                      ))}
                    </Swiper>
                    </ClientOnly>
                  </div>
                </div>

                {/* ===== Block: news-tabs ===== */}
                <div
                  data-block="news-tabs"
                  className="flex pc:flex-row flex-col gap-32 pc:my-0 my-32"
                >
                  <ul
                    data-element="category-tabs"
                    className="shrink-0 fs-32 leading-[1.2] *:font-fz-evil-empire *:font-medium items-center flex flex-row pc:flex-col justify-between "
                  >
                    {categories.map((category) => (
                      <li
                        key={category.id}
                        className={`relative ${
                          activeTab === category.slug ? "text-[#7d3434]" : "text-[#393939]"
                        }`}
                      >
                        <button
                          type="button"
                          tabIndex={-1}
                          data-api-source="hub:categories"
                          onClick={() => setActiveTab(category.slug)}
                        >
                          /{category.title}/
                        </button>
                      </li>
                    ))}
                    <li>
                      <Link
                        href={activeTab ? buildNewsCategoryPath(activeTab) : NEWS_LIST_PATH}
                        onClick={rememberComingFromHome}
                      >
                        <button type="button" tabIndex={-1}>
                          <img
                            className="object-contain"
                            src={`${ASSET_DIR}/icon-more.png`}
                            alt="Xem tất cả tin"
                          />
                        </button>
                      </Link>
                    </li>
                  </ul>

                  <ul
                    data-element="post-list"
                    className="grow h-auto pc:h-288 relative top-0 pc:-top-14"
                  >
                    {newsItems.map((post) => (
                      <li
                        key={post.id}
                        className="py-16 border-b border-[#606060] last:border-transparent"
                      >
                        <Link
                          href={buildNewsDetailPath(post)}
                          data-api-source="hub:posts"
                          className="hover:[&>p]:underline line-clamp-1 cursor-pointer fs-26 leading-[1.2] flex justify-between  text-[#606060]"
                          onClick={rememberComingFromHome}
                        >
                          <p>{post.title}</p>
                          {formatNewsShortDate(post.createdAt)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
