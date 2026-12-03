"use client";

import { useEffect, useRef, useState } from "react";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import { HoverTooltip } from "@/components/ui/HoverTooltip";
import { SITE } from "@/config/site.config";
import { type CharacterSkill, CHARACTERS } from "@/content/characters";

import type { CharactersViewProps } from "./CharactersSection";

/**
 * BLOCK/characters/CharactersDesktop — bản desktop của section nhân vật
 * (bản gốc: nhánh `device === "pc"` của `SlideMain`). Cao 950px thiết kế.
 *
 * Lớp (từ dưới lên):
 *   - character-video : video kỹ năng của nhân vật đang chọn, chiếm 60% bên phải
 *   - background      : ảnh nền giấy phủ lên video (phần phải trong suốt)
 *   - section-sidebar : cột trái 243px gồm logo và 4 nút chọn nhân vật
 *   - character-slider: mỗi slide gồm ảnh tên, mô tả, 4 icon kỹ năng (rê chuột
 *                       hiện mô tả), ảnh nhân vật và nút phát video
 *
 * Bấm nút phát: ẩn nút và phát video nền của nhân vật đó; đổi nhân vật thì
 * dừng mọi video và hiện lại nút phát.
 */

const ASSET_DIR = "/assets/images/home/characters";
const COMMON_DIR = "/assets/images/common";
/** Chu kỳ tự chuyển nhân vật. */
const AUTOPLAY_DELAY_MS = 5000;
/** Chờ video hiện ra rồi mới phát (giống bản gốc). */
const PLAY_DELAY_MS = 100;

/** Khung mô tả kỹ năng hiện khi rê chuột vào icon. */
function SkillTooltipContent({ skill }: { skill: CharacterSkill }) {
  return (
    <div className="relative bg-[url('/assets/images/home/characters/bg-skill-tooltip.png')] w-550 h-164 bg-no-repeat">
      <div className="absolute top-0 flex flex-col px-16 py-8 fs-18 leading-28">
        <span className="text-start underline text-gold">{skill.title}</span>
        {/* HTML tĩnh từ src/content/characters.ts */}
        <p
          className="text-start fs-16 leading-28 text-nowrap"
          dangerouslySetInnerHTML={{ __html: skill.descriptionHtml }}
        />
      </div>
    </div>
  );
}

export function CharactersDesktop({
  activeIndex,
  onSelect,
  onSlideSettled,
  onSwiperReady,
}: CharactersViewProps) {
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);
  const playTimeoutRef = useRef<number | undefined>(undefined);

  // Đổi nhân vật: dừng mọi video đang phát.
  useEffect(() => {
    videoRefs.current.forEach((video) => video?.pause());
    return () => window.clearTimeout(playTimeoutRef.current);
  }, [activeIndex]);

  const handlePlayVideo = (index: number) => {
    window.clearTimeout(playTimeoutRef.current);
    setIsVideoPlaying(true);
    playTimeoutRef.current = window.setTimeout(() => {
      void videoRefs.current[index]?.play();
    }, PLAY_DELAY_MS);
  };

  return (
    <section
      data-section="characters"
      data-pager
      className="relative hidden pc:block h-950 overflow-hidden"
    >
      {/* ===== Lớp: background ===== */}
      <div className="absolute left-0 top-0 bottom-0 right-0 w-full">
        <img
          className="object-cover w-full relative left-40"
          src={`${ASSET_DIR}/bg-characters.png`}
          width={1920}
          height={950}
          alt={SITE.name}
        />
        {/* Vệt trắng mờ che mép trái trên của ảnh nền */}
        <span className="absolute top-0 left-0 w-64 h-28 bg-white blur-md" />
      </div>

      {/* ===== Lớp: character-video (nằm dưới ảnh nền) ===== */}
      <div
        data-block="character-video"
        className="absolute -z-10 top-0 left-[40%] bottom-0 right-0"
      >
        {CHARACTERS.map((character, index) => (
          <video
            key={character.id}
            ref={(element) => {
              videoRefs.current[index] = element;
            }}
            playsInline
            loop
            tabIndex={0}
            className={`${index === activeIndex ? "block" : "hidden"} rounded-lg h-full outline-none origin-top object-cover`}
          >
            <source src={character.video} />
          </video>
        ))}
      </div>

      <div className="flex h-full overflow-hidden">
        {/* ===== Block: section-sidebar ===== */}
        <div data-block="section-sidebar" className="relative w-243">
          <img
            className="aspect-[243/950]"
            src={`${COMMON_DIR}/bg-sidebar.png`}
            width={243}
            height={950}
            alt={SITE.name}
          />
          <div className="absolute top-32 left-0 right-0">
            <div className="flex items-center justify-center">
              <img
                className="object-contain aspect-[184/208]"
                width={184}
                height={208}
                src={`${COMMON_DIR}/logo-game.png`}
                alt={SITE.name}
              />
            </div>
            <div
              data-block="character-picker"
              className="flex items-center flex-col justify-center gap-y-34 mt-30"
            >
              {CHARACTERS.map((character, index) => (
                <button
                  key={character.id}
                  type="button"
                  aria-pressed={index === activeIndex}
                  onClick={() => onSelect(index)}
                  className="relative"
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
          </div>
        </div>

        {/* ===== Block: character-slider ===== */}
        <div className="relative w-[calc(100%_-_243px)] h-full">
          <Swiper
            data-block="character-slider"
            centeredSlides
            grabCursor
            spaceBetween={30}
            slidesPerView={1}
            loop
            autoplay={{ delay: AUTOPLAY_DELAY_MS, pauseOnMouseEnter: true }}
            modules={[Autoplay]}
            onSwiper={onSwiperReady}
            onSlideChangeTransitionEnd={(swiper) => {
              onSlideSettled(swiper.realIndex);
              setIsVideoPlaying(false);
            }}
            className="h-full"
          >
            {CHARACTERS.map((character, index) => (
              <SwiperSlide key={character.id}>
                {/* ===== Block: character-info (cột chữ: tên, mô tả, kỹ năng) ===== */}
                <div data-block="character-info" className="pl-27 z-10 relative">
                  <img
                    className="mt-28 object-contain"
                    src={character.images.name}
                    alt={character.name}
                  />
                  <div className="w-560 min-h-400 text-black mt-40">
                    <img
                      className="object-contain aspect-[491/35]"
                      src={`${ASSET_DIR}/title-description.png`}
                      width={491}
                      height={35}
                      alt="Giới thiệu"
                    />
                    {/* HTML tĩnh từ src/content/characters.ts */}
                    <ul
                      className="character-description pl-27 mt-12 list-disc *:fs-18 *:leading-32 *:tracking-wider font-medium"
                      dangerouslySetInnerHTML={{ __html: character.descriptionHtml }}
                    />
                  </div>
                  <div className="mt-32 w-500">
                    <img
                      className="object-contain aspect-[491/34]"
                      src={`${ASSET_DIR}/title-skill.png`}
                      width={491}
                      height={34}
                      alt="Kỹ năng"
                    />
                    <ul className="flex w-full justify-between mt-32">
                      {character.skills.map((skill) => (
                        <li
                          key={skill.icon}
                          tabIndex={0}
                          className="cursor-default hover:shadow-[0_0_5px_4px_#fde089] rounded-full"
                        >
                          <HoverTooltip content={<SkillTooltipContent skill={skill} />}>
                            <img
                              className="object-contain aspect-[88/88]"
                              src={skill.icon}
                              width={88}
                              height={88}
                              alt={skill.title}
                            />
                          </HoverTooltip>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* ===== Block: character-art (đặt lệch trái và tràn xuống dưới theo thiết kế) ===== */}
                <div
                  data-block="character-art"
                  className="absolute top-0 -left-240 right-0 -bottom-56 flex items-center justify-center w-full"
                >
                  <img
                    style={{ width: "auto", height: "auto" }}
                    className="object-contain"
                    src={character.images.art}
                    alt={character.name}
                  />
                </div>

                {!isVideoPlaying && (
                  <button
                    type="button"
                    aria-label={`Phát video ${character.name}`}
                    onClick={() => handlePlayVideo(index)}
                    className="z-20 absolute top-1/2 -translate-y-1/2 right-1/4"
                  >
                    <img
                      className="object-contain aspect-[163/158]"
                      src={`${ASSET_DIR}/btn-play.png`}
                      width={163}
                      height={158}
                      alt="Phát video"
                    />
                  </button>
                )}
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
}
