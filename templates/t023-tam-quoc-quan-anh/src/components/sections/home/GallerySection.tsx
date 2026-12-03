"use client";

import { useRef, useState } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { Autoplay, EffectCoverflow } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { GALLERY_INITIAL_SLIDE, GALLERY_SLIDES } from "@/content/gallery";
import { SECTION_IDS } from "@/content/sections";

import { ClientOnly } from "@/components/ui/ClientOnly";

import { MOBILE_MEDIA, type SectionProps } from "../section-props";

/**
 * SECTION/HOME/GallerySection — "Hình Ảnh Đặc Sắc" (bản gốc: `Slides-page.tsx`, id "slide").
 *
 * Block duy nhất: gallery-slider — slider kiểu coverflow: ảnh giữa rõ nét, hai ảnh
 * bên cạnh lùi ra sau và tối đi. Có nút lùi/tiến hai bên và hàng chấm phân trang.
 * Tự chạy 10s, lặp vòng. Dữ liệu tĩnh: src/content/gallery.ts.
 */

const ASSET_DIR = "/assets/images/home/gallery";
const SLIDER_AUTOPLAY_MS = 10000;

/** Thông số hiệu ứng coverflow (theo bản gốc); `stretch` lớn hơn ở desktop. */
const COVERFLOW = {
  rotate: 0,
  stretch: 343,
  depth: 293,
  modifier: 1,
  slideShadows: false,
} as const;
const COVERFLOW_STRETCH_DESKTOP = 686;
/** Mốc Swiper đổi sang thông số desktop. */
const SWIPER_DESKTOP_BREAKPOINT = 768;

export function GallerySection({ sectionRef }: SectionProps) {
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(GALLERY_INITIAL_SLIDE);
  const lastIndex = GALLERY_SLIDES.length - 1;

  const goTo = (index: number) => {
    swiperRef.current?.slideToLoop(index);
    setActiveIndex(index);
  };
  const showNext = () => goTo(activeIndex === lastIndex ? 0 : activeIndex + 1);
  const showPrevious = () => goTo(activeIndex === 0 ? lastIndex : activeIndex - 1);

  return (
    <section id={SECTION_IDS.gallery} ref={sectionRef} data-section="gallery">
      <div className="relative h-1140 pc:h-1080">
        {/* Ảnh nền */}
        <picture>
          <source media={MOBILE_MEDIA} srcSet={`${ASSET_DIR}/bg-gallery--mb.jpg`} />
          <img className="object-contain" src={`${ASSET_DIR}/bg-gallery.jpg`} alt="" />
        </picture>

        <div className="pc:block absolute pc:top-0 pc:-translate-y-0 top-1/2 transform -translate-x-1/2 -translate-y-1/2 left-1/2">
          {/* Tiêu đề section */}
          <div className="flex items-center justify-center mb-64 mt-120">
            <picture data-element="section-title" className="animate-title-bob">
              <source media={MOBILE_MEDIA} srcSet={`${ASSET_DIR}/title-gallery--mb.png`} />
              <img
                className="object-contain"
                src={`${ASSET_DIR}/title-gallery.png`}
                alt="Hình ảnh đặc sắc"
              />
            </picture>
          </div>

          {/* ===== Block: gallery-slider ===== */}
          <div
            data-block="gallery-slider"
            className="w-726 h-364 pc:w-1430 pc:h-710 relative "
          >
            <div className="slider px-60 pc:px-80 pc:h-full">
              <ClientOnly>
              <Swiper
                className="gallery-swiper"
                slidesPerView={1.3}
                effect="coverflow"
                grabCursor={true}
                centeredSlides={true}
                modules={[EffectCoverflow, Autoplay]}
                coverflowEffect={COVERFLOW}
                breakpoints={{
                  [SWIPER_DESKTOP_BREAKPOINT]: {
                    coverflowEffect: { stretch: COVERFLOW_STRETCH_DESKTOP },
                  },
                }}
                loop={true}
                cssMode={false}
                initialSlide={GALLERY_INITIAL_SLIDE}
                autoplay={{ delay: SLIDER_AUTOPLAY_MS }}
                onSwiper={(swiper) => {
                  swiperRef.current = swiper;
                }}
                onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
              >
                {GALLERY_SLIDES.map((slide, index) => (
                  <SwiperSlide
                    key={slide.artPc}
                    className={`w-585 pc:w-auto ${
                      activeIndex === index ? "opacity-100" : "opacity-60"
                    } transition-opacity duration-300`}
                  >
                    <picture>
                      <source media={MOBILE_MEDIA} srcSet={slide.artMobile} />
                      <img
                        className="object-contain"
                        src={slide.artPc}
                        alt={`Hình ảnh ${index + 1}`}
                      />
                    </picture>
                  </SwiperSlide>
                ))}
              </Swiper>
              </ClientOnly>

              {/* Nút lùi / tiến */}
              <div className="control absolute top-[35%] pc:top-[40%] left-0 right-0 -translate-y-1/2 flex justify-between z-10 ">
                <div
                  role="button"
                  aria-label="Ảnh trước"
                  className="prev-btn cursor-pointer"
                  onClick={showPrevious}
                >
                  <picture>
                    <source media={MOBILE_MEDIA} srcSet={`${ASSET_DIR}/btn-prev--mb.png`} />
                    <img className="object-contain" src={`${ASSET_DIR}/btn-prev.png`} alt="" />
                  </picture>
                </div>
                <div
                  role="button"
                  aria-label="Ảnh sau"
                  className="next-btn cursor-pointer"
                  onClick={showNext}
                >
                  <picture>
                    <source media={MOBILE_MEDIA} srcSet={`${ASSET_DIR}/btn-next--mb.png`} />
                    <img className="object-contain" src={`${ASSET_DIR}/btn-next.png`} alt="" />
                  </picture>
                </div>
              </div>

              {/* Chấm phân trang (style gallery-dot / gallery-dot-active) */}
              <div className="pagination flex items-center gap-13 justify-center z-10 cursor-pointer mt-14">
                {GALLERY_SLIDES.map((slide, index) => (
                  <span
                    key={slide.artPc}
                    className={activeIndex === index ? "gallery-dot-active" : "gallery-dot"}
                    onClick={() => goTo(index)}
                  ></span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
