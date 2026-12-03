"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import { SectionTitle } from "@/components/ui/SectionTitle";
import { CHARACTERS } from "@/content/characters";
import { HOME_SECTIONS } from "@/content/sections";
import { buildYoutubeEmbedUrl } from "@/lib/urls";
import { useSiteConfig } from "@/providers/SiteConfigProvider";
import { useVideoModal } from "@/providers/VideoModalProvider";

/**
 * SECTION/HOME/CharactersSection — giới thiệu 9 môn phái (bản gốc: `#section3`).
 *
 * Block:
 *   - character-info    : tên (font thư pháp, chữ gradient), cốt truyện, ảnh chỉ số; lớp thứ hai (cùng tên block) là ảnh bảng kỹ năng
 *   - character-art     : ảnh nhân vật lớn, lắc nhẹ
 *   - character-video   : video YouTube của nhân vật, nửa phải section (desktop) / nút play mở popup (mobile)
 *   - character-picker  : dải 9 nút chọn + 2 nút mũi tên lùi/tiến
 *
 * Hành vi (giống bundle gốc):
 *   - Tự chuyển nhân vật kế tiếp mỗi 6,5 giây; mọi thao tác chọn đều đếm lại từ đầu.
 *   - Khi đổi: nội dung cũ mờ đi -> sau 300ms thay nội dung -> các phần hiện lại
 *     lần lượt (tên, cốt truyện, kỹ năng, video), cách nhau 100ms.
 * Video từng nhân vật lấy từ API config `CHARACTER_VIDEO` (theo thứ tự CHARACTERS).
 */

/** Chu kỳ tự chuyển nhân vật. */
const AUTO_SLIDE_INTERVAL_MS = 6500;
/** Thời gian chờ nội dung cũ mờ đi trước khi thay. */
const SWAP_DELAY_MS = 300;
/** Khoảng cách giữa các bước hiện lại. */
const REVEAL_STEP_MS = 100;
/** Số bước hiện lại: 1 tên, 2 cốt truyện, 3 kỹ năng, 4 video. */
const REVEAL_STEP_COUNT = 4;

const ASSET_DIR = "/assets/images/home/characters";
const IMAGE_CLASS = "block h-auto w-full";
const FADE_CLASS = "transition-all duration-300 ease-[ease]";
/** Các khối con của `.characters`: định vị tuyệt đối, canh giữa theo chiều dọc. */
const LAYER_CLASS = "absolute top-1/2 [transform:translateY(-50%)]";
/** Nút mũi tên: kích thước giữ vw gốc vì bản gốc không đổi ở mobile. */
const ARROW_CLASS =
  "absolute z-10 h-[5vw] w-[3.6458333333vw] cursor-pointer bg-cover bg-center bg-no-repeat [transform:translateY(-50%)] top-[-2vw] mb:top-[-2.5vw]";

export function CharactersSection() {
  const config = useSiteConfig();
  const openVideo = useVideoModal();
  const [activeIndex, setActiveIndex] = useState(0);
  /** 0 = đang ẩn nội dung; 1..4 = số phần đã hiện lại. */
  const [revealStep, setRevealStep] = useState(REVEAL_STEP_COUNT);
  /** Tăng lên mỗi lần người dùng thao tác để đếm lại chu kỳ tự chuyển. */
  const [autoSlideResetKey, setAutoSlideResetKey] = useState(0);
  const timeoutIdsRef = useRef<number[]>([]);

  const character = CHARACTERS[activeIndex];
  const youtubeId = config?.characterYoutubeIds[activeIndex] ?? "";
  const videoUrl = buildYoutubeEmbedUrl(youtubeId);

  const clearTimeouts = () => {
    timeoutIdsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutIdsRef.current = [];
  };

  /** Chuyển sang nhân vật `index` kèm chuỗi hiệu ứng ẩn -> thay -> hiện lần lượt. */
  const selectCharacter = (index: number) => {
    if (index === activeIndex) return;
    clearTimeouts();
    setRevealStep(0);
    timeoutIdsRef.current.push(
      window.setTimeout(() => setActiveIndex(index), SWAP_DELAY_MS),
    );
    for (let step = 1; step <= REVEAL_STEP_COUNT; step++) {
      timeoutIdsRef.current.push(
        window.setTimeout(
          () => setRevealStep(step),
          SWAP_DELAY_MS + step * REVEAL_STEP_MS,
        ),
      );
    }
  };

  /** Người dùng chọn: đổi nhân vật và đếm lại chu kỳ tự chuyển. */
  const handleSelect = (index: number) => {
    selectCharacter(index);
    setAutoSlideResetKey((key) => key + 1);
  };

  const autoAdvance = useEffectEvent(() =>
    selectCharacter((activeIndex + 1) % CHARACTERS.length),
  );

  useEffect(() => {
    const intervalId = window.setInterval(autoAdvance, AUTO_SLIDE_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, [autoSlideResetKey]);

  useEffect(() => clearTimeouts, []);

  const isHidden = revealStep === 0;
  const opacityAt = (step: number) =>
    revealStep >= step ? "opacity-100" : "opacity-0";

  return (
    <section
      id={HOME_SECTIONS.characters.id}
      data-section="characters"
      className="relative block h-1327 overflow-hidden mb:h-920"
    >
      <div className="mb:pt-10">
        <SectionTitle image={`${ASSET_DIR}/title-characters.png`} text="Môn phái" />

        <div className="relative mt-100 h-650 w-full mb:-mt-40 mb:flex mb:h-580 mb:items-center mb:justify-center">
          {/* ===== Block: character-info ===== */}
          <div
            data-block="character-info"
            className={`${LAYER_CLASS} left-200 z-2 w-440 text-white mb:relative mb:left-auto mb:w-340 mb:pl-20`}
          >
            <div
              className={`fs-109 -mb-50 -ml-115 h-217 bg-[linear-gradient(to_right,#166cb3_35%,#aff3f8,#d5f6f8)] bg-clip-text text-center font-fzh-game-full leading-[2] text-transparent capitalize mb:fs-90 mb:mb-0 mb:-ml-20 mb:h-145 mb:w-[117%] mb:pl-25 mb:text-left ${FADE_CLASS} ${opacityAt(1)}`}
            >
              {character.name}
            </div>
            <div className="fs-22 mt-10 h-300 w-340 mb:fs-18 mb:h-220 mb:w-full">
              <p className={`${FADE_CLASS} ${opacityAt(2)}`}>{character.story}</p>
            </div>
            <div className="mt-10 w-295 mb:mt-20 mb:w-235">
              <img src={character.images.info} alt="info" className={IMAGE_CLASS} />
            </div>
          </div>

          {/* ===== Block: character-info, lớp kỹ năng (mobile: xoay ngang 90 độ) ===== */}
          <div
            data-block="character-info"
            className={`${LAYER_CLASS} left-540 z-3 w-205 mb:top-335 mb:left-463 mb:z-2 mb:w-150 mb:[transform:rotate(-90deg)]`}
          >
            <img
              src={character.images.skill}
              alt="skill"
              className={`${IMAGE_CLASS} ${FADE_CLASS} ${opacityAt(3)}`}
            />
          </div>

          {/* ===== Block: character-art ===== */}
          <div
            data-block="character-art"
            className="absolute top-[calc(var(--spacing)*-185)] left-504 z-2 w-895 before:absolute before:bottom-19 before:left-441 before:-z-1 before:block before:h-651 before:w-250 before:bg-[url(/assets/images/home/characters/bg-artifact-glow.png)] before:bg-contain before:bg-center before:bg-no-repeat before:content-[''] mb:relative mb:top-auto mb:left-auto mb:z-1 mb:-mt-30 mb:-ml-60 mb:h-580 mb:w-470 mb:before:hidden"
          >
            {/* Lớp bọc lo việc mờ dần; ảnh bên trong lo việc lắc */}
            <div
              className={`transition-all duration-500 ease-[ease] mb:absolute mb:top-0 mb:left-[calc(var(--spacing)*-74)] mb:w-700 ${
                isHidden ? "opacity-0" : "opacity-100"
              }`}
            >
              <img
                src={character.images.art}
                alt={character.name}
                className={`${IMAGE_CLASS} animate-sway`}
              />
            </div>
          </div>

          {/* ===== Block: character-video, nút play (chỉ mobile) ===== */}
          <button
            type="button"
            aria-label={`Xem video ${character.name}`}
            data-block="character-video"
            onClick={() => openVideo(youtubeId)}
            className="absolute top-[47.15625vw] left-[60%] z-2 hidden w-120 cursor-pointer [transform:translateY(-50%)] mb:block"
          >
            <img
              src="/assets/images/common/icon-play.png"
              alt=""
              className="inline w-[17vw] max-w-none align-baseline"
            />
          </button>

          {/* ===== Block: character-video, khung video (chỉ desktop) ===== */}
          <div
            data-block="character-video"
            className={`${LAYER_CLASS} right-0 z-1 h-full w-967 bg-black mb:hidden`}
          >
            {/* Khung cắt: iframe phóng 1.2 lần để che viền đen của video */}
            <div className="relative z-1 h-full w-full overflow-hidden bg-black">
              <div className="absolute top-0 left-0 h-full w-full overflow-hidden">
                {videoUrl && (
                  <iframe
                    src={videoUrl}
                    title={`Video ${character.name}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture;"
                    allowFullScreen
                    className={`block h-full w-full origin-center scale-120 border-0 ${FADE_CLASS} ${opacityAt(4)}`}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ===== Block: character-picker ===== */}
        <div
          data-block="character-picker"
          className="relative mx-auto mt-70 flex w-1416 items-center justify-center gap-24 mb:w-full mb:gap-x-15 mb:gap-y-5 mb:px-60"
        >
          {CHARACTERS.map((item, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleSelect(index)}
                className={`w-121 cursor-pointer transition-all duration-500 ease-[ease] hover:[filter:brightness(1.2)_drop-shadow(0px_0px_2px_#fff)_contrast(1.2)_saturate(1.5)] hover:[transform:scale(1.1)] mb:w-90 ${
                  isActive
                    ? "[filter:brightness(1.2)_drop-shadow(0px_0px_2px_#fff)_contrast(1.2)_saturate(1.5)] [transform:scale(1.1)]"
                    : "[filter:brightness(0.8)_drop-shadow(0px_0px_2px_#fff)]"
                }`}
              >
                <img src={item.images.thumb} alt={item.name} className={IMAGE_CLASS} />
              </button>
            );
          })}
        </div>

        {/* Hai mũi tên lùi/tiến nằm ngang hàng với dải nút (khối cao 0, định vị theo vw gốc) */}
        <div className="relative h-0 w-full">
          <button
            type="button"
            aria-label="Nhân vật trước"
            onClick={() =>
              handleSelect((activeIndex - 1 + CHARACTERS.length) % CHARACTERS.length)
            }
            className={`${ARROW_CLASS} left-[13vw] bg-[url(/assets/images/common/btn-arrow-prev.png)] mb:left-[4vw]`}
          />
          <button
            type="button"
            aria-label="Nhân vật sau"
            onClick={() => handleSelect((activeIndex + 1) % CHARACTERS.length)}
            className={`${ARROW_CLASS} right-[13vw] bg-[url(/assets/images/common/btn-arrow-next.png)] mb:right-[4vw]`}
          />
        </div>
      </div>
    </section>
  );
}
