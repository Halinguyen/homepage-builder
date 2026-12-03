"use client";

import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { SITE } from "@/config/site.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useViewport } from "@/hooks/useViewport";
import { getSdk } from "@/lib/sdk-client";
import { toSafeUrl } from "@/lib/urls";
import type { Slide } from "@/lib/vtvlive-sdk/index";

import { NewsTabsBlock } from "./NewsTabsBlock";

/**
 * SECTION/HOME/NewsSection — "tin tức" ở cuối trang chủ (bản gốc: `News`).
 *
 * Block:
 *   - section-sidebar: cột trái 243px (logo + ảnh tiêu đề dọc), chỉ bản desktop
 *   - banner-slider  : slider banner vuông, dữ liệu từ sdk.slides.getSlides()
 *   - news-tabs      : khối tab chuyên mục + danh sách tin + phân trang (NewsTabsBlock)
 *
 * Hai bản markup, render theo chiều rộng màn hình:
 *   - Desktop: cột trái 243px (logo + ảnh tiêu đề dọc); bên phải xếp ngang
 *              slider (625px) và khối tab (765px) trên ảnh nền.
 *   - Mobile : ảnh nền quyết định chiều cao; ảnh tiêu đề, slider rồi khối tab
 *              xếp dọc phủ lên trên.
 */

const ASSET_DIR = "/assets/images/home/news";
const COMMON_DIR = "/assets/images/common";
/** Chu kỳ tự chuyển banner. */
const AUTOPLAY_DELAY_MS = 3000;

const SLIDER_AUTOPLAY = {
  delay: AUTOPLAY_DELAY_MS,
  pauseOnMouseEnter: true,
  disableOnInteraction: true,
};

export function NewsSection() {
  const { width, isDesktop } = useViewport();
  const { data } = useAsyncData("site-slides", () => getSdk().slides.getSlides());
  const slides: Slide[] = data ?? [];

  if (width === 0) return null;

  if (!isDesktop) {
    return (
      <section data-section="news" data-pager className="relative pc:hidden">
        <img
          className="object-contain aspect-[780/1439]"
          src={`${ASSET_DIR}/bg-news--mb.png`}
          width={768}
          height={1439}
          alt={SITE.name}
        />
        <div className="absolute top-0 left-0 w-full">
          <div className="flex justify-center flex-col items-center">
            <img
              className="object-contain aspect-[603/150]"
              src={`${ASSET_DIR}/title-news--mb.png`}
              width={603}
              height={150}
              alt="Tin tức"
            />
            <div className="w-full">
              <Swiper
                data-block="banner-slider"
                grabCursor
                slidesPerView={1}
                loop
                spaceBetween={20}
                autoplay={SLIDER_AUTOPLAY}
                modules={[Autoplay]}
              >
                {slides.map((slide) => (
                  <SwiperSlide key={slide.image}>
                    <a
                      href={toSafeUrl(slide.link)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-full flex justify-center"
                    >
                      <img
                        className="object-contain aspect-[685/440]"
                        width={685}
                        height={440}
                        data-api-source="hub:slides"
                        src={slide.image}
                        alt={slide.title}
                      />
                    </a>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>
          <div className="flex items-center justify-center mt-16 flex-1">
            <NewsTabsBlock />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      data-section="news"
      data-pager
      className="relative h-950 overflow-hidden pc:block hidden"
    >
      <div className="flex h-full overflow-hidden">
        {/* ===== Block: section-sidebar ===== */}
        <div data-block="section-sidebar" className="relative w-243">
          <img
            className="aspect-[243/950]"
            src={`${COMMON_DIR}/bg-sidebar.png`}
            width={243}
            height={950}
            alt={SITE.name}
          />
          <div className="absolute top-32 left-0 right-0">
            <div className="flex items-center justify-center flex-col">
              <img
                className="object-contain aspect-[184/208]"
                width={184}
                height={208}
                src={`${COMMON_DIR}/logo-game.png`}
                alt={SITE.name}
              />
              <img
                className="object-contain aspect-[210/414]"
                width={210}
                height={414}
                src={`${ASSET_DIR}/title-news.png`}
                alt="Tin tức"
              />
            </div>
          </div>
        </div>

        {/* Ảnh nền phủ phần bên phải cột trái */}
        <div className="h-full absolute left-243">
          <img
            className="object-cover aspect-[1920/950] h-full"
            src={`${ASSET_DIR}/bg-news.png`}
            width={1920}
            height={950}
            alt={SITE.name}
          />
        </div>

        <div className="relative z-10 flex items-center ml-24">
          {/* ===== Block: banner-slider ===== */}
          <div className="w-625 min-w-625">
            <Swiper
              data-block="banner-slider"
              grabCursor
              slidesPerView={1}
              loop
              spaceBetween={20}
              autoplay={SLIDER_AUTOPLAY}
              modules={[Autoplay]}
            >
              {slides.map((slide) => (
                <SwiperSlide key={slide.image}>
                  <img
                    className="object-contain w-full"
                    data-api-source="hub:slides"
                    src={slide.image}
                    alt={slide.title}
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
          <div className="flex items-center justify-center flex-1 ml-24">
            <NewsTabsBlock />
          </div>
        </div>
      </div>
    </section>
  );
}
