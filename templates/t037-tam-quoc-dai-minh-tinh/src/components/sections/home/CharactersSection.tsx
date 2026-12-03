"use client";

import { useRef, useState } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { ClientOnly } from "@/components/ui/ClientOnly";
import { SectionShell } from "@/components/ui/SectionShell";
import { CHARACTERS } from "@/content/characters";

/**
 * SECTION/HOME/CharactersSection — giới thiệu tướng (bản gốc: `components/home/CharSlide.tsx`,
 * "Section 4" của trang chủ).
 *
 * Block:
 *   - section-title (element): ảnh tiêu đề phập phồng
 *   - character-slider: slider Swiper, mỗi slide gồm character-art (ảnh nhân vật lơ lửng) + character-info (ảnh tên + ảnh mô tả);
 *                        lặp vòng, tự chạy 3 giây; nút lùi/tiến chỉ có ở desktop
 *   - character-picker: hàng ảnh thu nhỏ để nhảy tới nhân vật (ảnh đang chọn phóng to, còn lại xám)
 *
 * Dữ liệu nhân vật là tĩnh: src/content/characters.ts.
 */

const ASSET_DIR = "/assets/images/home/characters";
const AUTO_PLAY_MS = 3000;
const SLIDE_GAP = 10;

const ARROW_BUTTON_CLASS =
  "absolute top-1/2 z-10 hidden -translate-y-1/2 pb-80 pc:flex";
const ARROW_IMAGE_CLASS = "aspect-39/79 w-40 object-contain";

export function CharactersSection() {
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <SectionShell
      name="characters"
      backgroundPc={`${ASSET_DIR}/bg-characters.webp`}
      backgroundMobile={`${ASSET_DIR}/bg-characters--mb.webp`}
    >
      <div className="absolute top-0 left-0 h-full w-full">
        {/* ===== Element: section-title ===== */}
        <div
          data-element="section-title"
          className="absolute top-20 left-1/2 z-10 -translate-x-1/2 mb:w-full"
        >
          <img
            src={`${ASSET_DIR}/title-characters.webp`}
            className="animate-scale-pulse object-contain"
            alt="Title"
          />
        </div>

        {/* ===== Block: character-slider ===== */}
        <div
          data-block="character-slider"
          className="absolute top-[10%] left-1/2 h-full w-full -translate-x-1/2 pc:top-80 pc:w-[90%]"
        >
          <div className="relative h-full w-full">
            <button
              type="button"
              onClick={() => swiperRef.current?.slidePrev()}
              className={`left-[9.5%] ${ARROW_BUTTON_CLASS}`}
              aria-label="Previous slide"
            >
              <img
                src={`${ASSET_DIR}/btn-arrow-prev.webp`}
                alt="Prev"
                className={ARROW_IMAGE_CLASS}
              />
            </button>

            <button
              type="button"
              onClick={() => swiperRef.current?.slideNext()}
              className={`right-[8%] ${ARROW_BUTTON_CLASS}`}
              aria-label="Next slide"
            >
              <img
                src={`${ASSET_DIR}/btn-arrow-next.webp`}
                alt="Next"
                className={ARROW_IMAGE_CLASS}
              />
            </button>

            <ClientOnly>

              <Swiper
                initialSlide={0}
                grabCursor={false}
                loop
                autoplay={{ delay: AUTO_PLAY_MS }}
                className="h-full w-full cursor-default overflow-hidden rounded-[10px]"
                spaceBetween={SLIDE_GAP}
                slidesPerView={1}
                modules={[Autoplay]}
                onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
                onSwiper={(swiper) => {
                  swiperRef.current = swiper;
                }}
              >
                {CHARACTERS.map((character, index) => (
                  <SwiperSlide key={character.id}>
                    <div className="relative h-full w-full">
                      <img
                        data-block="character-art"
                        src={character.images.art}
                        alt="Character"
                        loading={index === 0 ? "eager" : "lazy"}
                        className={`animate-floating absolute object-contain ${character.artPositionClass}`}
                      />

                      {/* Tên + mô tả: desktop nằm bên trái, mobile canh giữa phía dưới */}
                      <div data-block="character-info" className="absolute left-1/2 z-10 w-[80%] text-left mb:bottom-[23%] mb:-translate-x-1/2 pc:top-[12%] pc:left-[12.5%] pc:w-[35%]">
                        <div className="flex w-full justify-center">
                          <img
                            src={character.images.name}
                            alt={character.name}
                            className="object-contain pc:mb-12"
                          />
                        </div>
                        <div className="flex w-full justify-center">
                          <img
                            src={character.images.info}
                            alt="Description"
                            className="mt-12 object-contain"
                          />
                        </div>
                      </div>
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </ClientOnly>
          </div>
        </div>

        {/* ===== Block: character-picker ===== */}
        <div
          data-block="character-picker"
          className="absolute bottom-12 z-10 flex gap-12 mb:left-1/2 mb:w-full mb:-translate-x-1/2 mb:justify-center pc:left-[13%]"
        >
          {CHARACTERS.map((character, index) => (
            <button
              key={character.id}
              type="button"
              onClick={() => swiperRef.current?.slideToLoop(index)}
              className="block shrink-0"
              aria-label={`Go to slide ${index + 1}`}
            >
              <img
                src={character.images.thumb}
                alt={`Page ${index + 1}`}
                className={`aspect-square w-128 object-contain transition-all duration-200 ${
                  activeIndex === index ? "scale-110 opacity-100" : "grayscale"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
