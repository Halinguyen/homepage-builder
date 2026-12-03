"use client";

import { useRef, useState } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { CHARACTER_GROUPS } from "@/content/characters";
import { SECTION_IDS } from "@/content/sections";

import { ClientOnly } from "@/components/ui/ClientOnly";

import { MOBILE_MEDIA, type SectionProps } from "../section-props";

/**
 * SECTION/HOME/CharactersSection — "Giới Thiệu Tướng" (bản gốc: `Art-page.tsx`, id "art").
 *
 * Block:
 *   - character-slider : slider ảnh tướng của PHE đang chọn (tự chạy 6s, lặp vòng),
 *                        kèm 2 nút mũi tên (desktop: hai bên ảnh; mobile: hai góc dưới).
 *   - character-picker : dải nút chọn phe (desktop: cột dọc bên phải; mobile: hàng ngang phía trên).
 *                        Đổi phe thì slider được tạo lại và bắt đầu từ tướng đầu tiên.
 *
 * Dữ liệu tĩnh: src/content/characters.ts.
 */

const ASSET_DIR = "/assets/images/home/characters";
const SLIDER_AUTOPLAY_MS = 6000;
const ARROW_IMAGE = `${ASSET_DIR}/btn-slide.png`;
const ARROW_IMAGE_CLASS = "object-contain aspect-[115/105] animate-pulse-glow";

export function CharactersSection({ sectionRef }: SectionProps) {
  const [activeGroupId, setActiveGroupId] = useState(CHARACTER_GROUPS[0].id);
  const swiperRef = useRef<SwiperInstance | null>(null);

  const activeGroup =
    CHARACTER_GROUPS.find((group) => group.id === activeGroupId) ?? CHARACTER_GROUPS[0];

  const showNext = () => swiperRef.current?.slideNext();
  const showPrevious = () => swiperRef.current?.slidePrev();

  return (
    <section id={SECTION_IDS.characters} ref={sectionRef} data-section="characters">
      <div className="relative pc:h-auto h-1364">
        {/* Ảnh nền */}
        <picture>
          <source media={MOBILE_MEDIA} srcSet={`${ASSET_DIR}/bg-characters--mb.jpg`} />
          <img className="object-contain" src={`${ASSET_DIR}/bg-characters.png`} alt="" />
        </picture>

        {/* Tiêu đề section */}
        <div className="absolute pc:top-70 top-180 left-1/2 -translate-x-1/2 pc:w-auto w-full flex items-center justify-center">
          <picture data-element="section-title" className="animate-title-bob">
            <source media={MOBILE_MEDIA} srcSet={`${ASSET_DIR}/title-characters--mb.png`} />
            <img
              className="object-contain"
              src={`${ASSET_DIR}/title-characters.png`}
              alt="Giới thiệu tướng"
            />
          </picture>
        </div>

        {/* ===== Block: character-slider ===== */}
        <div
          data-block="character-slider"
          className="absolute top-[calc(50%+120px)] pc:top-[calc(50%+30px)] -translate-y-1/2 left-1/2 -translate-x-1/2"
        >
          <div className="scale-[1.1] pc:scale-95 max-w-1269 px-80">
            {/* key theo phe: đổi phe thì tạo slider mới, quay về tướng đầu */}
            <ClientOnly>
            <Swiper
              key={activeGroup.id}
              initialSlide={0}
              modules={[Autoplay]}
              loop={true}
              slidesPerView={1}
              grabCursor={true}
              spaceBetween={10}
              autoplay={{ delay: SLIDER_AUTOPLAY_MS }}
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
            >
              {activeGroup.characters.map((character) => (
                <SwiperSlide key={character.slug}>
                  <div className="flex items-center justify-center">
                    <picture>
                      <source media={MOBILE_MEDIA} srcSet={character.artMobile} />
                      <img className="object-contain" src={character.artPc} alt={character.slug} />
                    </picture>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
            </ClientOnly>
          </div>
          {/* Mũi tên (desktop) */}
          <button
            type="button"
            onClick={showNext}
            tabIndex={-1}
            aria-label="Tướng sau"
            className="pc:block hidden absolute animate-wobble-glow top-[43%] right-0 min-w-115"
          >
            <img src={ARROW_IMAGE} className={ARROW_IMAGE_CLASS} alt="" />
          </button>
          <button
            type="button"
            onClick={showPrevious}
            tabIndex={-1}
            aria-label="Tướng trước"
            className="pc:block hidden absolute animate-wobble-glow top-[43%] left-0 min-w-115 rotate-180"
          >
            <img src={ARROW_IMAGE} className={ARROW_IMAGE_CLASS} alt="" />
          </button>
        </div>

        {/* Mũi tên (mobile): hai góc dưới section */}
        <div className="pc:hidden block">
          <button
            type="button"
            onClick={showNext}
            tabIndex={-1}
            aria-label="Tướng sau"
            className="absolute animate-wobble-glow pc:bottom-[5%] bottom-[8%] pc:right-35 right-16 min-w-115"
          >
            <img src={ARROW_IMAGE} className={ARROW_IMAGE_CLASS} alt="" />
          </button>
          <button
            type="button"
            onClick={showPrevious}
            tabIndex={-1}
            aria-label="Tướng trước"
            className="absolute animate-wobble-glow pc:bottom-[5%] bottom-[8%] pc:left-35 left-16 min-w-115 rotate-180"
          >
            <img src={ARROW_IMAGE} className={ARROW_IMAGE_CLASS} alt="" />
          </button>
        </div>

        {/* ===== Block: character-picker ===== */}
        <div
          data-block="character-picker"
          className="absolute top-360 pc:top-1/2 pc:right-120 -translate-y-1/2 right-1/2"
        >
          <img
            src={`${ASSET_DIR}/line-factions.png`}
            className="rotate-90 pc:rotate-0"
            alt=""
          />
          <div className="absolute top-1/2 -translate-y-1/2 flex pc:flex-col left-1/2 -translate-x-1/2 gap-25 pc:gap-15">
            {CHARACTER_GROUPS.map((group) => {
              const isActive = group.id === activeGroup.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  tabIndex={-1}
                  aria-pressed={isActive}
                  onClick={() => setActiveGroupId(group.id)}
                  className={isActive ? "animate-float-scale" : ""}
                >
                  <img
                    src={group.icon}
                    alt={`Phe ${group.name}`}
                    loading="lazy"
                    className={`object-contain aspect-[1/1] min-w-96 ${
                      isActive ? "animate-pulse-glow" : ""
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
