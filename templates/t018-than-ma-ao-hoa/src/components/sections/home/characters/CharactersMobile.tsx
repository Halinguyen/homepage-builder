"use client";

import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { SITE } from "@/config/site.config";
import { CHARACTERS } from "@/content/characters";
import { buildNewsDetailPath } from "@/lib/urls";

import type { CharactersViewProps } from "./CharactersSection";

/**
 * BLOCK/characters/CharactersMobile — bản mobile của section nhân vật
 * (bản gốc: nhánh `device === "mb"` của `SlideMain`). Số đo là px thiết kế 768.
 *
 * Ảnh nền quyết định chiều cao section; nội dung phủ lên trên:
 *   - character-picker: hàng 4 nút chọn nhân vật
 *   - character-slider: mỗi slide gồm ảnh nhân vật, ảnh tên cách chơi,
 *                       đoạn mô tả cách chơi và nút xem chi tiết
 */

const ASSET_DIR = "/assets/images/home/characters";
/** Chu kỳ tự chuyển nhân vật. */
const AUTOPLAY_DELAY_MS = 5000;

export function CharactersMobile({
  activeIndex,
  onSelect,
  onSlideSettled,
  onSwiperReady,
}: CharactersViewProps) {
  return (
    <section data-section="characters" data-pager className="relative pc:hidden">
      <img
        className="object-contain aspect-[768/1167]"
        src={`${ASSET_DIR}/bg-characters--mb.png`}
        width={768}
        height={1167}
        alt={SITE.name}
      />
      <div className="absolute top-0 left-0 w-full">
        {/* ===== Block: character-picker ===== */}
        <div data-block="character-picker" className="flex justify-center gap-x-32 mt-24">
          {CHARACTERS.map((character, index) => (
            <button
              key={character.id}
              type="button"
              aria-pressed={index === activeIndex}
              onClick={() => onSelect(index)}
            >
              <img
                width={149}
                height={114}
                className="object-contain aspect-[149/114]"
                src={
                  index === activeIndex
                    ? character.images.thumbActive
                    : character.images.thumb
                }
                alt={character.name}
              />
            </button>
          ))}
        </div>

        {/* ===== Block: character-slider ===== */}
        <Swiper
          data-block="character-slider"
          centeredSlides
          grabCursor
          className="relative -top-12"
          slidesPerView="auto"
          loop
          spaceBetween={30}
          autoplay={{ delay: AUTOPLAY_DELAY_MS, pauseOnMouseEnter: true }}
          modules={[Autoplay]}
          onSwiper={onSwiperReady}
          onSlideChangeTransitionEnd={(swiper) => onSlideSettled(swiper.realIndex)}
        >
          {CHARACTERS.map((character, index) => (
            <SwiperSlide key={character.id}>
              <div className="relative left-0">
                <img
                  className="object-contain aspect-[768/1025] flex justify-end"
                  src={character.images.artMobile}
                  width={768}
                  height={1025}
                  alt={character.name}
                />
                <div className="absolute top-56 left-48">
                  <img
                    className="object-contain aspect-[244/184]"
                    src={character.playStyle.nameImage}
                    width={244}
                    height={184}
                    alt={character.playStyle.name}
                  />
                  <div className="w-530 min-h-458 text-black mt-40">
                    <img
                      className="object-contain"
                      src={`${ASSET_DIR}/title-playstyle--mb.png`}
                      alt="Cách chơi"
                    />
                    {/* HTML tĩnh từ src/content/characters.ts (không phải dữ liệu người dùng) */}
                    <ul
                      className={`character-description mt-12 *:fs-18 *:leading-36 font-medium ${
                        index === 0 ? "*:tracking-tight" : "*:tracking-wider"
                      }`}
                      dangerouslySetInnerHTML={{
                        __html: character.playStyle.descriptionHtml,
                      }}
                    />
                  </div>
                </div>
                <a
                  href={buildNewsDetailPath({ slug: character.playStyle.postSlug })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-56 left-48"
                >
                  <img
                    src={character.playStyle.buttonImage}
                    alt={`Xem cách chơi ${character.playStyle.name}`}
                  />
                </a>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
