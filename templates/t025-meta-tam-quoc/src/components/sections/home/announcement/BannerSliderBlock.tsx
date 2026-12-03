"use client";

import { useRef } from "react";
import { Pagination } from "swiper/modules";
import type { SwiperOptions } from "swiper/types";

import { useSwiper } from "@/hooks/useSwiper";

/**
 * BLOCK/announcement/BannerSliderBlock — slider banner bên trái khung tin
 * (bản gốc: `.swiper-topup`).
 *
 * Slide là danh sách ảnh TĨNH (bản gốc lặp 5 lần cùng một ảnh), vuốt để chuyển,
 * chạy vòng lặp. Bản gốc có khai báo tự chạy và chấm phân trang nhưng không nạp
 * module tự chạy và không style cho chấm, nên thực tế slider không tự chạy và
 * không thấy chấm; template giữ đúng như vậy.
 */

const SLIDE_IMAGE = "/assets/images/home/announcement/img-slide-default.jpg";
/** Số slide của bản gốc. Thay bằng mảng ảnh thật khi có nhiều banner. */
const SLIDE_COUNT = 5;
const SLIDES = Array.from({ length: SLIDE_COUNT }, (_, index) => ({
  image: SLIDE_IMAGE,
  alt: `Slide ${index + 1}`,
}));

/** Cấu hình Swiper giữ nguyên bản gốc. */
const SWIPER_OPTIONS: SwiperOptions = {
  modules: [Pagination],
  pagination: { el: ".swiper-pagination", clickable: true },
  loop: true,
};

export function BannerSliderBlock() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  useSwiper(containerRef, SWIPER_OPTIONS);

  return (
    <div data-block="banner-slider" className="w-825 mb:h-363 mb:w-full">
      <div
        ref={containerRef}
        className="relative flex h-full w-full items-center overflow-hidden"
      >
        <ul className="swiper-wrapper relative z-1 flex mb:h-full">
          {SLIDES.map((slide) => (
            <li key={slide.alt} className="swiper-slide h-440 w-825 mb:h-full mb:w-full">
              <img
                src={slide.image}
                alt={slide.alt}
                className="block h-full w-full object-cover"
              />
            </li>
          ))}
        </ul>
        {/* Chấm phân trang do Swiper tự sinh (không hiển thị vì không có nền, như bản gốc) */}
        <div className="swiper-pagination absolute bottom-10 left-1/2 z-2 flex w-full -translate-x-1/2 cursor-pointer items-center justify-center gap-15 mb:[&_.swiper-pagination-bullet]:h-25 mb:[&_.swiper-pagination-bullet]:w-25" />
      </div>
    </div>
  );
}
