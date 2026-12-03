"use client";

import { useRef, useState } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { SITE } from "@/config/site.config";
import { useViewport } from "@/hooks/useViewport";

/**
 * SECTION/HOME/FeaturesSection — slider "đặc sắc" (bản gốc: `SlideDacSac`).
 *
 * Hai bản markup, render theo chiều rộng màn hình:
 *   - Desktop: cột trái 243px (logo + ảnh tiêu đề dọc), bên phải là slider ảnh
 *              lớn nền đen cao 950px, hàng chấm chuyển slide ở góc trái dưới.
 *   - Mobile : ảnh nền quyết định chiều cao; ảnh tiêu đề, slider ảnh và hàng
 *              chấm canh giữa phủ lên trên.
 *
 * Ảnh slide là asset tĩnh: img-feature-{n}.webp (desktop) / img-feature-{n}--mb.jpg.
 */

const ASSET_DIR = "/assets/images/home/features";
const COMMON_DIR = "/assets/images/common";
/** Số slide (bằng số ảnh img-feature-* trong thư mục asset). */
const FEATURE_COUNT = 4;
const FEATURE_NUMBERS = Array.from({ length: FEATURE_COUNT }, (_, index) => index + 1);
/** Chu kỳ tự chuyển slide. */
const AUTOPLAY_DELAY_MS = 3000;

interface FeatureDotsProps {
  activeIndex: number;
  onSelect: (index: number) => void;
}

/** Hàng chấm chuyển slide: chấm đang chọn to hơn (42px) chấm thường (30px). */
function FeatureDots({ activeIndex, onSelect }: FeatureDotsProps) {
  return (
    <>
      {FEATURE_NUMBERS.map((number, index) => (
        <button
          key={number}
          type="button"
          aria-label={`Tới ảnh ${number}`}
          aria-current={index === activeIndex}
          onClick={() => onSelect(index)}
        >
          <img
            className={`object-contain aspect-[42/42] ${index === activeIndex ? "block" : "hidden"}`}
            src={`${ASSET_DIR}/icon-dot-active.png`}
            width={42}
            height={42}
            alt=""
          />
          <img
            className={`object-contain aspect-[30/30] ${index === activeIndex ? "hidden" : "block"}`}
            src={`${ASSET_DIR}/icon-dot.png`}
            width={30}
            height={30}
            alt=""
          />
        </button>
      ))}
    </>
  );
}

export function FeaturesSection() {
  const { width, isDesktop } = useViewport();
  const [activeIndex, setActiveIndex] = useState(0);
  const swiperRef = useRef<SwiperInstance | null>(null);

  const handleSelect = (index: number) => {
    if (index === activeIndex) return;
    setActiveIndex(index);
    swiperRef.current?.slideToLoop(index);
  };

  const handleSwiperReady = (swiper: SwiperInstance) => {
    swiperRef.current = swiper;
  };
  const handleSlideChange = (swiper: SwiperInstance) => setActiveIndex(swiper.realIndex);

  if (width === 0) return null;

  if (!isDesktop) {
    return (
      <section data-section="features" data-pager className="relative">
        <img
          className="object-contain aspect-[768/649]"
          src={`${ASSET_DIR}/bg-features--mb.png`}
          width={768}
          height={649}
          alt={SITE.name}
        />
        <div className="absolute top-0 left-0 w-full">
          <div className="flex justify-center">
            <img
              className="object-contain aspect-[603/150]"
              src={`${ASSET_DIR}/title-features--mb.png`}
              width={603}
              height={150}
              alt="Đặc sắc"
            />
          </div>
          <div className="flex justify-center px-43 relative">
            <div
              data-block="features-dots"
              className="absolute z-10 bottom-28 flex w-full justify-center gap-x-4"
            >
              <FeatureDots activeIndex={activeIndex} onSelect={handleSelect} />
            </div>
            <Swiper
              data-block="features-slider"
              centeredSlides
              grabCursor
              className="relative -top-12"
              slidesPerView="auto"
              spaceBetween={30}
              loop
              autoplay={{ delay: AUTOPLAY_DELAY_MS }}
              modules={[Autoplay]}
              onSwiper={handleSwiperReady}
              onSlideChange={handleSlideChange}
            >
              {FEATURE_NUMBERS.map((number) => (
                <SwiperSlide key={number}>
                  <img
                    className="object-contain aspect-[684/440]"
                    src={`${ASSET_DIR}/img-feature-${number}--mb.jpg`}
                    width={684}
                    height={440}
                    alt={`Đặc sắc ${number}`}
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      data-section="features"
      data-pager
      className="relative h-950 overflow-hidden"
    >
      <div className="flex h-full overflow-hidden">
        {/* ===== Block: section-sidebar ===== */}
        <div data-block="section-sidebar" className="relative w-243">
          <img
            className="aspect-[240/950]"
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
                src={`${ASSET_DIR}/title-features.png`}
                alt="Đặc sắc"
              />
            </div>
          </div>
        </div>

        {/* ===== Block: features-slider ===== */}
        <div className="relative w-[calc(100%_-_243px)] h-full bg-black">
          <div
            data-block="features-dots"
            className="absolute z-10 bottom-28 flex w-full gap-x-4 left-48"
          >
            <FeatureDots activeIndex={activeIndex} onSelect={handleSelect} />
          </div>
          <Swiper
            data-block="features-slider"
            centeredSlides
            grabCursor
            slidesPerView="auto"
            loop
            spaceBetween={30}
            autoplay={{
              delay: AUTOPLAY_DELAY_MS,
              pauseOnMouseEnter: true,
              disableOnInteraction: true,
            }}
            modules={[Autoplay]}
            onSwiper={handleSwiperReady}
            onSlideChange={handleSlideChange}
            className="h-full"
          >
            {FEATURE_NUMBERS.map((number) => (
              <SwiperSlide key={number}>
                <img
                  className="aspect-[1680/950] object-contain"
                  src={`${ASSET_DIR}/img-feature-${number}.webp`}
                  width={1680}
                  height={950}
                  alt={`Đặc sắc ${number}`}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
}
