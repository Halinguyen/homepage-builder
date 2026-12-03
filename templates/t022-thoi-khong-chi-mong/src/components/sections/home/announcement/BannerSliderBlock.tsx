"use client";

import { useEffect, useRef } from "react";
import Swiper from "swiper";
import { Pagination } from "swiper/modules";

import { useAsyncData } from "@/hooks/useAsyncData";
import { getSdk } from "@/lib/sdk-client";
import { toSafeUrl } from "@/lib/urls";

/**
 * BLOCK/announcement/BannerSliderBlock — slider banner trong khung (bản gốc: `.swiper-topup`).
 *
 * Dữ liệu: sdk.slides.getSlides() — hiển thị TẤT CẢ slide; bấm slide mở `link` ở tab mới.
 * Khi chưa có dữ liệu (đang nạp / lỗi / rỗng) hiển thị một ảnh mặc định.
 *
 * Dùng thư viện Swiper như bản gốc, với đúng cấu hình gốc: lặp vòng, chấm phân
 * trang bấm được. (Bản gốc có khai báo autoplay nhưng không nạp module Autoplay
 * nên slider không tự chạy; ở đây giữ nguyên hành vi đó.)
 * Swiper yêu cầu các class `swiper-wrapper`, `swiper-slide`, `swiper-pagination`;
 * chấm phân trang do Swiper sinh ra nên được style qua selector con `[&_.swiper-pagination-bullet]`.
 */

const FALLBACK_SLIDE_IMAGE = "/assets/images/home/announcement/img-slide-default.jpg";

const SLIDE_CLASS = "swiper-slide h-461 w-488 mb:h-full mb:w-full";
const SLIDE_IMAGE_CLASS = "block h-full w-full object-cover";

/** Chấm phân trang: thường / hover / đang chọn. */
const PAGINATION_CLASS = [
  "swiper-pagination absolute bottom-10 left-1/2 z-2 flex w-full cursor-pointer items-center justify-center gap-15 [transform:translate(-50%)]",
  "[&_.swiper-pagination-bullet]:h-15 [&_.swiper-pagination-bullet]:w-15 mb:[&_.swiper-pagination-bullet]:h-25 mb:[&_.swiper-pagination-bullet]:w-25",
  "[&_.swiper-pagination-bullet]:bg-[url(/assets/images/common/icon-bullet.png)] [&_.swiper-pagination-bullet]:bg-size-[100%_100%] [&_.swiper-pagination-bullet]:bg-center [&_.swiper-pagination-bullet]:bg-no-repeat",
  "[&_.swiper-pagination-bullet]:opacity-100 [&_.swiper-pagination-bullet]:transition-all [&_.swiper-pagination-bullet]:duration-300",
  "[&_.swiper-pagination-bullet:hover]:scale-120 [&_.swiper-pagination-bullet:hover]:brightness-120",
  "[&_.swiper-pagination-bullet-active]:scale-120 [&_.swiper-pagination-bullet-active]:brightness-120 [&_.swiper-pagination-bullet-active]:bg-[url(/assets/images/common/icon-bullet-active.png)]",
].join(" ");

export function BannerSliderBlock() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { data } = useAsyncData("slides", () => getSdk().slides.getSlides());
  const slides = data ?? [];
  const slideCount = slides.length;

  // Khởi tạo lại Swiper mỗi khi số slide đổi (ảnh mặc định -> dữ liệu API).
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const swiper = new Swiper(container, {
      modules: [Pagination],
      loop: true,
      pagination: {
        el: container.querySelector<HTMLElement>(".swiper-pagination"),
        clickable: true,
      },
    });
    return () => {
      swiper.destroy(true, true);
    };
  }, [slideCount]);

  return (
    <div
      data-block="banner-slider"
      className="h-525 w-519 bg-[url(/assets/images/home/announcement/frame-panel.png)] bg-cover bg-center bg-no-repeat pt-60 pr-21 pb-44 pl-21 mb:h-632 mb:w-752 mb:bg-[url(/assets/images/home/announcement/frame-panel--mb.png)] mb:pt-12 mb:pr-34 mb:pb-12 mb:pl-29"
    >
      {/* key: dựng lại DOM sạch cho Swiper khi danh sách slide thay đổi */}
      <div
        key={slideCount}
        ref={containerRef}
        className="relative flex h-full w-full items-center overflow-hidden"
      >
        <ul className="swiper-wrapper relative z-1 flex mb:h-full">
          {slideCount === 0 && (
            <li className={SLIDE_CLASS}>
              <img
                data-api-fallback
                src={FALLBACK_SLIDE_IMAGE}
                alt="Slide mặc định"
                className={SLIDE_IMAGE_CLASS}
              />
            </li>
          )}
          {slides.map((slide) => (
            <li key={slide.image} className={SLIDE_CLASS}>
              <a href={toSafeUrl(slide.link)} target="_blank" rel="noopener noreferrer">
                <img data-api-source="hub:slides" src={toSafeUrl(slide.image)} alt={slide.title} className={SLIDE_IMAGE_CLASS} />
              </a>
            </li>
          ))}
        </ul>
        <div className={PAGINATION_CLASS} />
      </div>
    </div>
  );
}
