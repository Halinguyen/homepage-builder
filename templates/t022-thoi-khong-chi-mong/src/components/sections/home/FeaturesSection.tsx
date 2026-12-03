"use client";

import { useEffect, useRef } from "react";
import Swiper from "swiper";
import { EffectCreative, Navigation, Pagination } from "swiper/modules";

import { SectionTitle } from "@/components/ui/SectionTitle";
import { HOME_SECTIONS } from "@/content/sections";

/**
 * SECTION/HOME/FeaturesSection — slider ảnh "đặc sắc" (bản gốc: `#section4`, `.swiper-feature`).
 *
 * Block duy nhất: features-slider — slide đang chọn nằm giữa và sáng, hai slide
 * kề bên thu nhỏ, lùi ra sau và tối đi (hiệu ứng "creative" của Swiper).
 * Có nút lùi/tiến hai bên và hàng chấm phân trang bên dưới.
 *
 * Ảnh slide là tĩnh (FEATURE_IMAGES). Cấu hình Swiper giữ nguyên bản gốc.
 * (Bản gốc khai báo autoplay nhưng không nạp module Autoplay nên slider không tự chạy.)
 * Chấm và nút do Swiper điều khiển nên được style qua selector con `[&_.swiper-...]`.
 */

const ASSET_DIR = "/assets/images/home/features";

/** Danh sách ảnh slide theo thứ tự hiển thị. */
const FEATURE_IMAGES = [1, 2, 3, 4, 5, 6].map(
  (index) => `${ASSET_DIR}/img-feature-0${index}.jpg`,
);

/** Thời lượng chuyển slide (ms). */
const SLIDE_SPEED_MS = 600;
/** Từ bề rộng này trở lên dùng bố cục desktop (slide rộng theo CSS). */
const DESKTOP_BREAKPOINT_PX = 1024;

/** Slide: mặc định tối, slide đang chọn sáng và nổi lên trên. */
const SLIDE_CLASS =
  "swiper-slide w-992 brightness-50 transition-all duration-600 ease-[ease] mb:h-420 mb:w-690 [&.swiper-slide-active]:z-2 [&.swiper-slide-active]:brightness-100";

const PAGINATION_CLASS = [
  "swiper-pagination mt-8 flex w-full cursor-pointer items-center justify-center gap-30 mb:mt-20 mb:gap-40",
  "[&_.swiper-pagination-bullet]:h-36 [&_.swiper-pagination-bullet]:w-36",
  "[&_.swiper-pagination-bullet]:bg-[url(/assets/images/common/icon-bullet.png)] [&_.swiper-pagination-bullet]:bg-size-[100%_100%] [&_.swiper-pagination-bullet]:bg-center [&_.swiper-pagination-bullet]:bg-no-repeat",
  "[&_.swiper-pagination-bullet]:opacity-100 [&_.swiper-pagination-bullet]:transition-all [&_.swiper-pagination-bullet]:duration-300",
  "[&_.swiper-pagination-bullet:hover]:scale-120 [&_.swiper-pagination-bullet:hover]:brightness-120",
  "[&_.swiper-pagination-bullet-active]:scale-120 [&_.swiper-pagination-bullet-active]:brightness-120 [&_.swiper-pagination-bullet-active]:bg-[url(/assets/images/common/icon-bullet-active.png)]",
].join(" ");

/** Nút lùi/tiến: desktop dùng mũi tên chung; mobile dùng mũi tên riêng có viền đỏ. */
const ARROW_CLASS =
  "absolute top-[46%] m-0 h-66 w-47 cursor-pointer bg-size-[100%_100%] bg-center bg-no-repeat transition-all duration-300 ease-[ease] [transform:translateY(-50%)] hover:brightness-120 hover:[transform:translateY(-50%)_scale(1.2)] mb:[filter:brightness(1.2)_drop-shadow(2px_0px_4px_#e42626)]";

export function FeaturesSection() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const swiper = new Swiper(container, {
      modules: [EffectCreative, Pagination, Navigation],
      slidesPerView: "auto",
      centeredSlides: true,
      loop: true,
      speed: SLIDE_SPEED_MS,
      effect: "creative",
      creativeEffect: {
        prev: { translate: ["-45%", 0, -300], scale: 0.6 },
        next: { translate: ["45%", 0, 300], scale: 0.6 },
      },
      breakpoints: {
        0: { slidesPerView: 1 },
        [DESKTOP_BREAKPOINT_PX]: { slidesPerView: "auto" },
      },
      pagination: {
        el: container.querySelector<HTMLElement>(".swiper-pagination"),
        clickable: true,
      },
      navigation: {
        nextEl: container.querySelector<HTMLElement>(".swiper-button-next"),
        prevEl: container.querySelector<HTMLElement>(".swiper-button-prev"),
      },
    });
    return () => {
      swiper.destroy(true, true);
    };
  }, []);

  return (
    <section
      id={HOME_SECTIONS.features.id}
      data-section="features"
      className="relative block h-1059 overflow-hidden mb:h-672"
    >
      <div>
        <SectionTitle image={`${ASSET_DIR}/title-features.png`} text="Đặc sắc" />

        <div data-block="features-slider">
          <div
            ref={containerRef}
            className="relative mx-auto flex w-1460 flex-row flex-wrap justify-center overflow-visible mb:mt-30 mb:w-760"
          >
            <ul className="swiper-wrapper flex items-center">
              {FEATURE_IMAGES.map((image, index) => (
                <li key={image} className={SLIDE_CLASS}>
                  <img
                    src={image}
                    alt={`Slide ${index + 1}`}
                    className="inline h-552 w-full max-w-none align-baseline mb:h-full mb:object-cover"
                  />
                </li>
              ))}
            </ul>

            <div className={PAGINATION_CLASS} />
            <div
              role="button"
              aria-label="Slide sau"
              className={`swiper-button-next right-130 bg-[url(/assets/images/common/btn-arrow-next.png)] mb:right-50 mb:bg-[url(/assets/images/home/features/btn-arrow-next--mb.png)] ${ARROW_CLASS}`}
            />
            <div
              role="button"
              aria-label="Slide trước"
              className={`swiper-button-prev left-130 bg-[url(/assets/images/common/btn-arrow-prev.png)] mb:left-50 mb:bg-[url(/assets/images/home/features/btn-arrow-prev--mb.png)] ${ARROW_CLASS}`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
