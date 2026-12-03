"use client";

import { useEffect, useRef, useState } from "react";

import { SectionShell } from "@/components/ui/SectionShell";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { CHARACTERS } from "@/content/characters";
import { HOME_SECTIONS } from "@/content/sections";

/**
 * SECTION/HOME/CharactersSection — "Môn phái" (bản gốc: `#page3`).
 *
 * Block (đều định vị tuyệt đối trong lớp nội dung của section):
 *   - character-art    : ảnh nhân vật lớn dán đáy, canh giữa (nằm dưới các block khác)
 *   - character-info   : gồm 3 element định vị tuyệt đối
 *       character-name  ảnh chữ tên môn phái (trái)
 *       character-skill ảnh danh sách kỹ năng (phải)
 *       character-stats ảnh biểu đồ chỉ số (phải, dưới skill; mobile nằm bên trái)
 *   - character-picker : thanh dán đáy gồm nút lùi/tiến + 4 nút chọn môn phái
 *
 * Hành vi đổi môn phái (giống `updateCharInfo()` của bản gốc):
 *   làm mờ + hạ nhẹ ảnh nhân vật và ảnh kỹ năng -> sau 300ms đổi toàn bộ ảnh -> hiện lại.
 * Dữ liệu là tĩnh: src/content/characters.ts.
 */

/** Thời gian chờ ảnh mờ đi trước khi đổi nội dung. */
const SWITCH_DELAY_MS = 300;

const ASSET_DIR = "/assets/images/home/characters";
const ARROW_IMAGE = "/assets/images/common/btn-arrow-prev.png";

const IMAGE_CLASS = "block h-auto w-full";
/** Chuyển động khi đổi môn phái: mờ dần + trượt 10px (bản gốc: `.changing`). */
const SWITCH_TRANSITION_CLASS =
  "transition-[opacity,transform] duration-400 ease-[ease]";
const ARROW_BUTTON_CLASS =
  "h-63 w-52 cursor-pointer bg-contain bg-center bg-no-repeat transition-all duration-300 hover:scale-105 hover:brightness-110";

export function CharactersSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isSwitching, setIsSwitching] = useState(false);
  const switchTimeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(switchTimeoutRef.current), []);

  const character = CHARACTERS[activeIndex];
  const switchingClass = isSwitching
    ? "translate-y-[10px] opacity-0 mb:translate-y-10"
    : "translate-y-0 opacity-100";

  /** Chuyển sang nhân vật `index` kèm hiệu ứng mờ dần. */
  const selectCharacter = (index: number) => {
    if (index === activeIndex) return;
    setIsSwitching(true);
    window.clearTimeout(switchTimeoutRef.current);
    switchTimeoutRef.current = window.setTimeout(() => {
      setActiveIndex(index);
      setIsSwitching(false);
    }, SWITCH_DELAY_MS);
  };

  const selectPrevious = () =>
    selectCharacter((activeIndex - 1 + CHARACTERS.length) % CHARACTERS.length);
  const selectNext = () => selectCharacter((activeIndex + 1) % CHARACTERS.length);

  return (
    <SectionShell
      name="characters"
      id={HOME_SECTIONS.characters.id}
      backgroundPc={`${ASSET_DIR}/bg-characters.webp`}
      backgroundMobile={`${ASSET_DIR}/bg-characters--mb.webp`}
    >
      <SectionTitle image={`${ASSET_DIR}/title-characters.webp`} text="Môn phái" />

      <div>
        {/* ===== Block: character-art (mobile có thêm lớp phủ trang trí bằng ::before) ===== */}
        <div
          data-block="character-art"
          className="absolute bottom-0 left-1/2 z-1 h-auto w-[85.7083333333vw] -translate-x-1/2 mb:w-full mb:before:pointer-events-none mb:before:absolute mb:before:top-0 mb:before:right-0 mb:before:z-2 mb:before:h-1366 mb:before:w-854 mb:before:bg-[url(/assets/images/home/characters/bg-art-overlay--mb.webp)] mb:before:bg-size-[100%_100%] mb:before:bg-no-repeat mb:before:content-['']"
        >
          <img
            src={character.images.art}
            alt={character.name}
            className={`block h-full w-full object-cover mb:hidden ${SWITCH_TRANSITION_CLASS} ${switchingClass}`}
          />
          <img
            src={character.images.artMobile}
            alt={character.name}
            className={`relative z-1 hidden h-full w-full object-cover mb:block ${SWITCH_TRANSITION_CLASS} ${switchingClass}`}
          />
        </div>

        {/* ===== Block: character-info (3 element định vị tuyệt đối) ===== */}
        <div data-block="character-info">
        {/* Element: character-name */}
        <div
          data-element="character-name"
          className="absolute top-196 left-190 z-2 w-366 mb:top-177 mb:left-0 mb:w-295"
        >
          {/* Ảnh tên không có transition: biến mất và hiện lại tức thì khi đổi môn phái */}
          <img
            src={character.images.name}
            alt={character.name}
            className={`${IMAGE_CLASS} ${switchingClass}`}
          />
        </div>

        {/* Element: character-skill */}
        <div
          data-element="character-skill"
          className={`absolute top-210 right-253 z-2 w-247 mb:top-305 mb:right-0 mb:w-144 ${SWITCH_TRANSITION_CLASS} ${switchingClass}`}
        >
          <img
            src={character.images.skill}
            alt="Skill"
            className={`${IMAGE_CLASS} mb:hidden`}
          />
          <img
            src={character.images.skillMobile}
            alt="Skill"
            className="hidden h-auto w-full mb:block"
          />
        </div>

        {/* Element: character-stats */}
        <div
          data-element="character-stats"
          className="absolute top-464 right-200 z-2 w-335 mb:top-860 mb:right-auto mb:left-10"
        >
          <img
            src={character.images.info}
            alt="Stats"
            className={`${IMAGE_CLASS} ${switchingClass}`}
          />
        </div>
        </div>

        {/* ===== Block: character-picker ===== */}
        <div
          data-block="character-picker"
          className="absolute bottom-0 left-0 z-2 flex h-210 w-[100vw] items-center justify-center gap-10 bg-[url(/assets/images/home/characters/bg-picker-shadow.png)] bg-size-[100%] bg-bottom bg-no-repeat mb:h-220 mb:w-full"
        >
          <button
            type="button"
            aria-label="Môn phái trước"
            onClick={selectPrevious}
            style={{ backgroundImage: `url(${ARROW_IMAGE})` }}
            className={ARROW_BUTTON_CLASS}
          />

          <div className="flex w-740 justify-center">
            {CHARACTERS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={index === activeIndex}
                onClick={() => selectCharacter(index)}
                className={`block w-192 cursor-pointer transition-all duration-300 hover:scale-105 hover:brightness-110 hover:grayscale-0 ${
                  index === activeIndex ? "brightness-110 grayscale-0" : "grayscale"
                }`}
              >
                <img src={item.images.thumb} alt={item.name} className={IMAGE_CLASS} />
              </button>
            ))}
          </div>

          {/* Nút tiến dùng chung ảnh mũi tên, xoay 180 độ */}
          <button
            type="button"
            aria-label="Môn phái sau"
            onClick={selectNext}
            style={{ backgroundImage: `url(${ARROW_IMAGE})` }}
            className={`rotate-180 ${ARROW_BUTTON_CLASS}`}
          />
        </div>
      </div>
    </SectionShell>
  );
}
