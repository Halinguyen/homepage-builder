"use client";

import { useEffect, useRef } from "react";
import Swiper from "swiper/bundle";
import type { SwiperOptions } from "swiper/types";

import { SectionShell } from "@/components/ui/SectionShell";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { HOME_SECTIONS } from "@/content/sections";
import { FEATURE_SLIDES } from "@/content/slides";

/**
 * SECTION/HOME/FeaturesSection — "Tính năng" (bản gốc: `#page4`).
 *
 * Block duy nhất: features-slider — slider ảnh lớn kiểu "coverflow": slide giữa
 * to rõ, hai slide bên cạnh thu nhỏ 80% và mờ 60%, lệch sang hai bên 25%.
 * Có nút lùi/tiến (chỉ desktop) và hàng chấm phân trang.
 *
 * Dùng đúng thư viện của bản gốc: Swiper 11 (`swiper/bundle`) với cùng cấu hình,
 * và giống bản gốc KHÔNG nạp CSS của Swiper — toàn bộ layout nằm ở class bên dưới.
 * Các class `swiper`, `swiper-wrapper`, `swiper-slide`, `swiper-pagination-bullet`
 * là tên Swiper yêu cầu / tự sinh, phải giữ nguyên.
 * Ảnh slide là tĩnh: src/content/slides.ts.
 */

const ASSET_DIR = "/assets/images/home/features";

/** Cấu hình Swiper, giữ nguyên từ index.js của bản gốc. */
const SWIPER_OPTIONS: SwiperOptions = {
  slidesPerView: "auto",
  spaceBetween: 0,
  centeredSlides: true,
  loop: true,
  speed: 800,
  autoplay: { delay: 4000, disableOnInteraction: false },
  effect: "creative",
  creativeEffect: {
    prev: { translate: ["-25%", 0, 0], scale: 0.8, opacity: 0.6 },
    next: { translate: ["25%", 0, 0], scale: 0.8, opacity: 0.6 },
    // Bản gốc còn khai báo `current` nhưng Swiper không có tuỳ chọn này (bị bỏ qua).
  },
};

/** Nút lùi/tiến: nằm giữa chiều cao lớp nội dung, chỉ desktop. */
const ARROW_CLASS =
  "absolute top-1/2 z-20 h-122 w-127 cursor-pointer bg-[url(/assets/images/home/features/btn-arrow-next.webp)] bg-contain bg-center bg-no-repeat [filter:drop-shadow(0_0_5px_rgba(0,0,0,0.5))] transition-all duration-300 hover:[filter:brightness(1.2)_drop-shadow(0_0_10px_rgba(255,215,0,0.5))] mb:hidden";

/** Chấm phân trang do Swiper sinh ra (thẻ span `.swiper-pagination-bullet`). */
const PAGINATION_CLASS =
  "mx-auto flex h-40 w-529 justify-center gap-20 bg-[url(/assets/images/home/features/line-pagination.png)] bg-size-[100%] bg-center bg-no-repeat mb:mt-30 [&_.swiper-pagination-bullet]:h-51 [&_.swiper-pagination-bullet]:w-51 [&_.swiper-pagination-bullet]:cursor-pointer [&_.swiper-pagination-bullet]:bg-[url(/assets/images/home/features/icon-bullet.png)] [&_.swiper-pagination-bullet]:bg-size-[100%_100%] [&_.swiper-pagination-bullet]:bg-center [&_.swiper-pagination-bullet]:bg-no-repeat [&_.swiper-pagination-bullet-active]:bg-[url(/assets/images/home/features/icon-bullet-active.png)]";

export function FeaturesSection() {
  const swiperRef = useRef<HTMLDivElement | null>(null);
  const prevRef = useRef<HTMLDivElement | null>(null);
  const nextRef = useRef<HTMLDivElement | null>(null);
  const paginationRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!swiperRef.current) return;
    const swiper = new Swiper(swiperRef.current, {
      ...SWIPER_OPTIONS,
      pagination: { el: paginationRef.current, clickable: true },
      navigation: { nextEl: nextRef.current, prevEl: prevRef.current },
    });
    return () => swiper.destroy(true, true);
  }, []);

  return (
    <SectionShell
      name="features"
      id={HOME_SECTIONS.features.id}
      backgroundPc={`${ASSET_DIR}/bg-features.webp`}
      backgroundMobile={`${ASSET_DIR}/bg-features--mb.webp`}
    >
      <SectionTitle image={`${ASSET_DIR}/title-features.webp`} text="Tính năng" />

      <div data-block="features-slider">
        <div
          ref={swiperRef}
          className="swiper relative mx-auto mt-90 mb-20 w-full overflow-visible mb:mt-100 mb:mb-0"
        >
          {/* Dải slide rộng gấp 3 lần màn hình và lệch trái 1 màn hình để slide giữa nằm chính giữa */}
          <div className="swiper-wrapper ml-[-100%] flex w-[300%] mb:ml-[-170%] mb:w-[440%]">
            {FEATURE_SLIDES.map((image, index) => (
              <div
                key={image}
                className="swiper-slide h-507 w-898 bg-[url(/assets/images/home/features/frame-slide.png)] bg-size-[100%_100%] bg-no-repeat p-15 transition-all duration-300 ease-[ease] mb:h-555 mb:w-full"
              >
                <img
                  src={image}
                  alt={`Slide ${index + 1}`}
                  className="block h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        <div
          ref={prevRef}
          aria-label="Slide trước"
          className={`left-250 [transform:translateY(-50%)_rotate(180deg)] ${ARROW_CLASS}`}
        />
        <div
          ref={nextRef}
          aria-label="Slide sau"
          className={`right-250 [transform:translateY(-50%)] ${ARROW_CLASS}`}
        />
        <div ref={paginationRef} className={PAGINATION_CLASS} />
      </div>
    </SectionShell>
  );
}
