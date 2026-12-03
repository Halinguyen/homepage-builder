"use client";

import { useRef, useState } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { Autoplay, EffectCoverflow } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { ClientOnly } from "@/components/ui/ClientOnly";
import { SectionShell } from "@/components/ui/SectionShell";
import { FEATURE_SLIDES } from "@/content/features";

/**
 * SECTION/HOME/FeaturesSection — slider ảnh tính năng (bản gốc: `components/SliderCpn.tsx`,
 * "Section 5" của trang chủ).
 *
 * Block:
 *   - section-title (element): ảnh tiêu đề phập phồng
 *   - features-slider: Swiper lặp vòng, tự chạy 3 giây.
 *       mobile (< 768px) : trượt thường, 1 ảnh
 *       từ 768px         : hiệu ứng coverflow, ảnh giữa rõ, hai ảnh bên lùi sau và xám
 *     kèm hàng chấm phân trang và nút lùi/tiến (nút chỉ có ở desktop)
 *
 * Dữ liệu ảnh là tĩnh: src/content/features.ts.
 * Style slide không ở giữa: xem `[data-block="features-slider"]` trong globals.css.
 */

const ASSET_DIR = "/assets/images/home/features";
const AUTO_PLAY_MS = 3000;
/** Slide hiển thị đầu tiên (bản gốc bắt đầu từ ảnh thứ 3). */
const INITIAL_SLIDE_INDEX = 2;
/** Mốc Swiper chuyển sang hiệu ứng coverflow (px màn hình). */
const COVERFLOW_MIN_WIDTH = 768;

const ARROW_IMAGE_CLASS = "aspect-102/76 object-contain";

export function FeaturesSection() {
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const slideCount = FEATURE_SLIDES.length;

  const slideTo = (index: number) => {
    swiperRef.current?.slideToLoop(index);
    setActiveIndex(index);
  };
  const handleNextSlide = () => slideTo((activeIndex + 1) % slideCount);
  const handlePrevSlide = () => slideTo((activeIndex - 1 + slideCount) % slideCount);

  return (
    <SectionShell
      name="features"
      backgroundPc={`${ASSET_DIR}/bg-features.webp`}
      backgroundMobile={`${ASSET_DIR}/bg-features--mb.webp`}
    >
      <div
        data-block="features-slider"
        className="absolute top-0 left-0 h-full w-full"
      >
        {/* ===== Element: section-title ===== */}
        <div
          data-element="section-title"
          className="absolute top-20 left-1/2 z-10 -translate-x-1/2 mb:w-full"
        >
          <img
            src={`${ASSET_DIR}/title-features.webp`}
            className="animate-scale-pulse object-contain"
            alt="Title"
          />
        </div>

        <div className="relative top-[27%] left-1/2 w-[90%] -translate-x-1/2 pc:top-[20%]">
          <ClientOnly>
            <Swiper
              modules={[Autoplay, EffectCoverflow]}
              className="h-full w-[90%] overflow-hidden pc:max-w-[70%]"
              loop
              cssMode={false}
              grabCursor
              autoplay={{ delay: AUTO_PLAY_MS }}
              slidesPerView={1}
              spaceBetween={0}
              initialSlide={INITIAL_SLIDE_INDEX}
              effect="coverflow"
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
              breakpoints={{
                0: { slidesPerView: 1, effect: "slide" },
                [COVERFLOW_MIN_WIDTH]: {
                  slidesPerView: 1.3,
                  centeredSlides: true,
                  effect: "coverflow",
                  coverflowEffect: {
                    rotate: 0,
                    stretch: 343,
                    depth: 293,
                    modifier: 1,
                    slideShadows: false,
                  },
                },
              }}
            >
              {FEATURE_SLIDES.map((slide, index) => (
                <SwiperSlide
                  key={slide.image}
                  className={`w-585 transition-opacity duration-300 ${
                    activeIndex === index ? "opacity-100" : "opacity-60"
                  }`}
                >
                  <a href={slide.link} className="block aspect-902/508">
                    <img
                      src={slide.image}
                      className="h-full w-full object-cover"
                      alt={slide.title}
                      loading={index === activeIndex ? "eager" : "lazy"}
                    />
                  </a>
                </SwiperSlide>
              ))}
            </Swiper>
          </ClientOnly>

          {/* Chấm phân trang */}
          <div className="relative mt-16 flex items-center justify-center">
            <div className="relative flex items-center justify-center gap-24">
              {FEATURE_SLIDES.map((slide, index) => (
                <button
                  key={slide.image}
                  type="button"
                  aria-label={`Go to slide ${index + 1}`}
                  onClick={() => slideTo(index)}
                  className="relative z-10 flex items-center justify-center"
                >
                  <img
                    src={
                      activeIndex === index
                        ? `${ASSET_DIR}/icon-dot-active.webp`
                        : `${ASSET_DIR}/icon-dot.webp`
                    }
                    alt={`Page ${index + 1}`}
                    className="h-16 w-16 object-contain"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Nút lùi / tiến (desktop) */}
          <div className="absolute top-1/2 right-160 left-160 z-10 hidden -translate-y-1/2 justify-between pc:flex">
            <button
              type="button"
              className="cursor-pointer"
              onClick={handlePrevSlide}
              aria-label="Previous slide"
            >
              <img
                src={`${ASSET_DIR}/btn-arrow-prev.webp`}
                className={ARROW_IMAGE_CLASS}
                alt=""
                loading="lazy"
              />
            </button>
            <button
              type="button"
              className="cursor-pointer"
              onClick={handleNextSlide}
              aria-label="Next slide"
            >
              <img
                src={`${ASSET_DIR}/btn-arrow-next.webp`}
                className={ARROW_IMAGE_CLASS}
                alt=""
                loading="lazy"
              />
            </button>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
