"use client";

import { useEffect, useRef, useState } from "react";

import { SectionShell } from "@/components/ui/SectionShell";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { CHARACTERS } from "@/content/characters";
import { HOME_SECTIONS } from "@/content/sections";

/**
 * SECTION/HOME/CharactersSection — "Giang Hồ Danh Tướng" (bản gốc: `#page3`).
 *
 * Block:
 *   - character-art   : ảnh nhân vật phủ kín section (nằm dưới các block khác)
 *   - character-info  : ảnh danh hiệu, ảnh tên, khung mô tả
 *   - character-picker: nút lùi/tiến + dải 6 nút chọn nhân vật
 *
 * Hành vi đổi nhân vật (giống `updateCharInfo()` của bản gốc):
 *   làm mờ ảnh nhân vật + mô tả -> sau 300ms đổi nội dung -> hiện lại.
 * Dữ liệu nhân vật là tĩnh: src/content/characters.ts.
 */

/** Thời gian chờ ảnh/mô tả mờ đi trước khi đổi nội dung. */
const SWITCH_DELAY_MS = 300;

const ASSET_DIR = "/assets/images/home/characters";
const ARROW_IMAGE = "/assets/images/common/btn-arrow-prev.png";

const ARROW_BUTTON_CLASS =
  "h-129 w-95 cursor-pointer bg-contain bg-center bg-no-repeat transition-all duration-300 hover:scale-105 hover:brightness-110 mb:h-100 mb:w-68";
const ART_IMAGE_CLASS =
  "h-full w-full object-cover transition-opacity duration-500 ease-[ease]";

export function CharactersSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isSwitching, setIsSwitching] = useState(false);
  const switchTimeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(switchTimeoutRef.current), []);

  const character = CHARACTERS[activeIndex];
  const fadeClass = isSwitching ? "opacity-0" : "opacity-100";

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
      backgroundPc={`${ASSET_DIR}/bg-characters.jpg`}
      backgroundMobile={`${ASSET_DIR}/bg-characters--mb.jpg`}
      hasLeaves
    >
      <SectionTitle
        image={`${ASSET_DIR}/title-characters.png`}
        text="Giang hồ danh tướng"
      />

      <div>
        {/* ===== Block: character-info ===== */}
        <div
          data-block="character-info"
          className="relative z-2 -mt-100 ml-230 w-712 mb:-mt-10 mb:ml-20 mb:w-full"
        >
          <div className="mx-auto w-591 mb:mx-0 mb:w-504">
            <img
              src={character.images.faction}
              alt="Tướng"
              className="block h-auto w-full"
            />
          </div>
          <div className="mx-auto -mt-60 w-453 mb:mx-0 mb:-mt-50 mb:w-480">
            <img
              src={character.images.name}
              alt={character.name}
              className="block h-auto w-full"
            />
          </div>
          <div
            className={`fs-36 -mt-10 h-280 w-712 bg-[url(/assets/images/home/characters/bg-description.png)] bg-cover bg-center bg-no-repeat px-30 pt-40 font-league leading-[1.2] text-[#2e2e35] transition-opacity duration-400 ease-[ease] mb:fs-45 mb:mx-auto mb:mt-340 mb:h-350 mb:bg-size-[100%_100%] ${fadeClass}`}
          >
            {character.description}
          </div>
        </div>

        {/* ===== Block: character-art (phủ kín section, nằm dưới) ===== */}
        <div data-block="character-art" className="absolute top-0 left-0 z-1 h-full w-full">
          <img
            src={character.images.art}
            alt="Tướng Xuất Trận"
            className={`block mb:hidden ${ART_IMAGE_CLASS} ${fadeClass}`}
          />
          <img
            src={character.images.artMobile}
            alt="Tướng Xuất Trận Mobile"
            className={`hidden mb:block ${ART_IMAGE_CLASS} ${fadeClass}`}
          />
        </div>

        {/* ===== Block: character-picker ===== */}
        <div
          data-block="character-picker"
          className="relative z-2 mx-auto mt-30 flex w-1330 items-center justify-between gap-10 mb:mt-10 mb:w-974"
        >
          <button
            type="button"
            aria-label="Nhân vật trước"
            onClick={selectPrevious}
            style={{ backgroundImage: `url(${ARROW_IMAGE})` }}
            className={`${ARROW_BUTTON_CLASS} mb:hover:scale-100`}
          />

          <div className="mx-auto flex w-1120 justify-between rounded-[--spacing(60)] bg-black/24 p-12 mb:w-830 mb:rounded-[--spacing(50)] mb:p-5">
            {CHARACTERS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={index === activeIndex}
                onClick={() => selectCharacter(index)}
                className={`block w-147 cursor-pointer transition-all duration-300 hover:scale-105 hover:brightness-110 hover:grayscale-0 mb:w-125 mb:hover:scale-100 ${
                  index === activeIndex ? "brightness-110 grayscale-0" : "grayscale"
                }`}
              >
                <img
                  src={item.images.thumb}
                  alt={item.name}
                  className="block h-auto w-full"
                />
              </button>
            ))}
          </div>

          {/* Nút tiến dùng chung ảnh mũi tên, xoay 180 độ */}
          <button
            type="button"
            aria-label="Nhân vật sau"
            onClick={selectNext}
            style={{ backgroundImage: `url(${ARROW_IMAGE})` }}
            className={`rotate-180 ${ARROW_BUTTON_CLASS}`}
          />
        </div>
      </div>
    </SectionShell>
  );
}
