"use client";

import { useRef } from "react";
import { EffectCreative, Navigation, Pagination } from "swiper/modules";
import type { SwiperOptions } from "swiper/types";

import { SectionShell } from "@/components/ui/SectionShell";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { HOME_SECTIONS } from "@/content/sections";
import { useSwiper } from "@/hooks/useSwiper";

/**
 * SECTION/HOME/FeaturesSection — "MêTa Đặc Sắc" (bản gốc: `#page4`, `.section-4`).
 *
 * Block duy nhất: features-slider — slider ảnh tính năng kiểu "coverflow":
 * ảnh giữa to, hai ảnh kề bên thu nhỏ 60% và lùi ra sau (hiệu ứng creative của Swiper).
 *
 * Element:
 *   - decor-arrow : mũi tên trang trí bay vào liên tục ở góc trên phải
 *   - slides      : 5 ảnh TĨNH (img-slide-01..05)
 *   - pagination  : thanh kẻ đỏ có các chấm, chấm đang chọn là hình tam giác, hai đầu có hoa văn
 *   - prev / next : hai nút ảnh hai bên, to lên khi rê chuột
 * Bản gốc khai báo tự chạy nhưng không nạp module tự chạy nên slider chỉ chuyển khi bấm/vuốt.
 */

const ASSET_DIR = "/assets/images/home/features";
const SLIDE_COUNT = 5;
const SLIDES = Array.from({ length: SLIDE_COUNT }, (_, index) => ({
  image: `${ASSET_DIR}/img-slide-0${index + 1}.png`,
  alt: `Slide ${index + 1}`,
}));

/** Cấu hình Swiper giữ nguyên bản gốc. */
const SWIPER_OPTIONS: SwiperOptions = {
  modules: [EffectCreative, Pagination, Navigation],
  slidesPerView: "auto",
  centeredSlides: true,
  loop: true,
  speed: 600,
  effect: "creative",
  creativeEffect: {
    prev: { translate: ["-40%", 0, -500], scale: 0.6 },
    next: { translate: ["40%", 0, 500], scale: 0.6 },
  },
  pagination: { el: ".swiper-pagination", clickable: true },
  navigation: { nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" },
};

/** Nút lùi/tiến: thu 85%, rê chuột về 100%. */
const NAV_BUTTON_CLASS =
  "absolute top-1/2 h-141 w-248 cursor-pointer bg-contain bg-no-repeat transition-all duration-200 " +
  "[transform:translateY(-50%)_scale(0.85)] hover:[transform:translateY(-50%)_scale(1)] mb:h-70 mb:w-120";

/** Thanh phân trang + chấm (chấm do Swiper sinh ra với class `.swiper-pagination-bullet`). */
const PAGINATION_CLASS =
  "swiper-pagination relative mx-auto my-50 flex h-[2px] w-[35%] items-center justify-around bg-[#a03036] mb:w-[70%] " +
  // Hoa văn hai đầu thanh (::before / ::after)
  "before:-mt-6 before:-ml-94 before:block before:h-29 before:w-74 before:bg-[url(/assets/images/home/features/decor-pagination-left.png)] before:bg-contain before:bg-no-repeat before:content-[''] " +
  "after:-mt-6 after:-mr-94 after:block after:h-29 after:w-74 after:bg-[url(/assets/images/home/features/decor-pagination-right.png)] after:bg-contain after:bg-no-repeat after:content-[''] " +
  "mb:before:-mt-4 mb:after:-mt-4 " +
  // Chấm thường
  "[&_.swiper-pagination-bullet]:h-16 [&_.swiper-pagination-bullet]:w-16 [&_.swiper-pagination-bullet]:cursor-pointer [&_.swiper-pagination-bullet]:rounded-[--spacing(16)] " +
  "[&_.swiper-pagination-bullet]:bg-[#fff1b8] [&_.swiper-pagination-bullet]:[filter:drop-shadow(0_1px_8px_#fa8602)] " +
  // Chấm đang chọn: hình tam giác
  "[&_.swiper-pagination-bullet-active]:h-27! [&_.swiper-pagination-bullet-active]:w-30! [&_.swiper-pagination-bullet-active]:rounded-[--spacing(16)] " +
  "[&_.swiper-pagination-bullet-active]:bg-transparent! [&_.swiper-pagination-bullet-active]:bg-[url(/assets/images/home/features/icon-bullet-active.png)]! [&_.swiper-pagination-bullet-active]:bg-size-[100%] [&_.swiper-pagination-bullet-active]:bg-no-repeat";

export function FeaturesSection() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  useSwiper(containerRef, SWIPER_OPTIONS);

  return (
    <SectionShell
      name="features"
      id={HOME_SECTIONS.features.id}
      backgroundPc={`${ASSET_DIR}/bg-features.jpg`}
      backgroundMobile={`${ASSET_DIR}/bg-features--mb.jpg`}
      className="mb:-mt-[1px]"
      innerClassName="pt-210 mb:pt-0"
    >
      <SectionTitle variant="crimson">MêTa đặc sắc</SectionTitle>

      <div data-block="features-slider" className="relative mx-auto w-1670 mb:w-full">
        {/* Mũi tên trang trí */}
        <div
          aria-hidden="true"
          style={{ backgroundImage: `url(${ASSET_DIR}/decor-arrow.png)` }}
          className="absolute -top-55 right-180 z-2 block h-175 w-155 animate-arrow-fly-in bg-contain bg-no-repeat perspective-[800px] will-change-[transform,filter,opacity] mb:right-0 mb:w-116"
        />

        <div ref={containerRef}>
          <ul className="swiper-wrapper flex">
            {SLIDES.map((slide) => (
              <li key={slide.alt} className="swiper-slide">
                <img
                  src={slide.image}
                  alt={slide.alt}
                  className="inline h-auto w-1122 max-w-none align-baseline mb:w-726"
                />
              </li>
            ))}
          </ul>
          <div className={PAGINATION_CLASS} />
          <div
            style={{ backgroundImage: `url(${ASSET_DIR}/btn-slide-next.png)` }}
            className={`swiper-button-next right-165 mb:-right-10 ${NAV_BUTTON_CLASS}`}
          />
          <div
            style={{ backgroundImage: `url(${ASSET_DIR}/btn-slide-prev.png)` }}
            className={`swiper-button-prev left-165 mb:-left-10 ${NAV_BUTTON_CLASS}`}
          />
        </div>
      </div>
    </SectionShell>
  );
}
