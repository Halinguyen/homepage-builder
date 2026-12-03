"use client";

import { useState } from "react";

import { SectionShell } from "@/components/ui/SectionShell";
import { NBSP, SectionTitle } from "@/components/ui/SectionTitle";
import { CHARACTERS } from "@/content/characters";
import { HOME_SECTIONS } from "@/content/sections";

/**
 * SECTION/HOME/CharactersSection — "MêTa Tướng" (bản gốc: `#page3`, `.section-3`).
 *
 * Block:
 *   - character-art   : ảnh tướng lớn dán sát mép trái section
 *   - character-info  : ảnh tên tướng, ảnh động kỹ năng, đoạn mô tả (màu chữ theo từng tướng)
 *   - character-picker: mũi tên lùi/tiến + 6 nút chọn tướng (nút đang chọn có vòng sáng xoay)
 *
 * Đổi tướng: 4 phần tử (ảnh tướng, tên, ảnh động, mô tả) chạy lại hiệu ứng
 * "fade-scale". Hiệu ứng cũng chạy một lần khi vừa tải trang, giống bản gốc.
 * Dữ liệu tướng là tĩnh: src/content/characters.ts.
 *
 * Mobile: ảnh tướng phủ ngang, tên đưa lên góc phải, ảnh động nằm trên, mô tả
 * nằm dưới trong khung nền vàng nhạt.
 */

const ASSET_DIR = "/assets/images/home/characters";
const FADE_CLASS = "animate-fade-scale";

/** Mũi tên lùi/tiến của hàng chọn tướng. */
const ARROW_CLASS =
  "block h-47 w-107 cursor-pointer bg-contain bg-no-repeat mb:h-28 mb:w-63";

export function CharactersSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const character = CHARACTERS[activeIndex];
  const total = CHARACTERS.length;

  return (
    <SectionShell
      name="characters"
      id={HOME_SECTIONS.characters.id}
      backgroundPc={`${ASSET_DIR}/bg-characters.jpg`}
      backgroundMobile={`${ASSET_DIR}/bg-characters--mb.jpg`}
      className="mb:z-2 mb:-mt-[1px]"
      // ::before: dải hoa văn vắt ngang mép trên section
      innerClassName="before:pointer-events-none before:absolute before:-top-46 before:left-0 before:z-3 before:h-279 before:w-full before:bg-[url(/assets/images/home/characters/decor-top.png)] before:bg-contain before:bg-no-repeat before:content-[''] mb:pt-65 mb:before:-top-37 mb:before:h-100 mb:before:bg-[url(/assets/images/home/characters/decor-top--mb.png)]"
    >
      <SectionTitle>
        {NBSP}
        <i>M</i>ê<i>T</i>
        {`a ${NBSP}`}
        <i>T</i>
        {`ướng ${NBSP}`}
      </SectionTitle>

      <div>
        <div className="flex h-750 justify-end pt-50 pr-210 mb:pr-0">
          {/* ===== Block: character-art ===== */}
          <div
            key={`art-${character.id}`}
            data-block="character-art"
            className={`absolute top-[1px] left-0 w-1113 after:pointer-events-none after:absolute after:bottom-0 after:left-0 after:block after:h-167 after:w-136 after:bg-[url(/assets/images/home/characters/decor-bottom.png)] after:bg-cover after:bg-no-repeat after:content-[''] mb:top-17 mb:h-auto mb:w-full mb:after:h-[8.6979166667vw] mb:after:w-[7.0833333333vw] ${FADE_CLASS}`}
          >
            <img
              src={character.images.art}
              alt={character.name}
              className="block h-auto w-full mb:hidden"
            />
            <img
              src={character.images.artMobile}
              alt={character.name}
              className="hidden h-auto w-full mb:block"
            />
          </div>

          {/* ===== Block: character-info ===== */}
          <div
            data-block="character-info"
            className="relative z-2 flex w-944 flex-row flex-wrap mb:w-420 mb:flex-col-reverse mb:flex-nowrap mb:justify-end mb:gap-20 mb:pt-90"
          >
            <div
              key={`name-${character.id}`}
              className={`h-175 max-w-994 mb:absolute mb:-top-10 mb:right-0 mb:h-80 mb:max-w-full ${FADE_CLASS}`}
            >
              <img
                src={character.images.name}
                alt={character.name}
                className="m-auto block max-w-full mb:max-w-[110%]"
              />
            </div>
            <div
              key={`anim-${character.id}`}
              className={`h-484 w-400 mb:-ml-10 mb:h-287 mb:w-418 ${FADE_CLASS}`}
            >
              <img
                src={character.images.anim}
                alt=""
                className="block h-auto w-full mb:hidden"
              />
              <img
                src={character.images.animMobile}
                alt=""
                className="hidden h-auto w-full mb:block"
              />
            </div>
            <div
              key={`desc-${character.id}`}
              style={{ color: character.descriptionColor }}
              className={`fs-40 -ml-20 w-400 text-justify font-league text-shadow-[1px_1px_4px_#ad3803] mb:fs-31 mb:mx-auto mb:w-[90%] mb:rounded-[--spacing(5)] mb:bg-[rgba(251,249,190,0.45)] mb:p-20 mb:shadow-[0_0_4px_#00000061] ${FADE_CLASS}`}
            >
              {character.description}
            </div>
          </div>
        </div>

        {/* ===== Block: character-picker ===== */}
        <div
          data-block="character-picker"
          className="relative mt-30 flex scale-95 items-center justify-end pr-145 mb:z-2 mb:-mt-40 mb:justify-center mb:pr-0"
        >
          <button
            type="button"
            aria-label="Tướng trước"
            onClick={() => setActiveIndex((activeIndex - 1 + total) % total)}
            style={{ backgroundImage: `url(${ASSET_DIR}/btn-arrow-prev.png)` }}
            className={`${ARROW_CLASS} -mr-25 mb:-mr-15`}
          />
          {CHARACTERS.map((item, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveIndex(index)}
                className={`relative flex h-142 w-142 cursor-pointer items-center justify-center transition-all duration-300 mb:h-86 mb:w-86 ${
                  isActive
                    ? // Vòng sáng xoay quanh nút đang chọn (::before)
                      "grayscale-0 before:absolute before:top-0 before:left-0 before:z-1 before:h-full before:w-full before:animate-rotate-360 before:bg-[url(/assets/images/home/characters/frame-thumb-active.png)] before:bg-size-[100%_100%] before:bg-no-repeat before:content-['']"
                    : "grayscale hover:scale-105 hover:grayscale-0"
                }`}
              >
                <img
                  src={item.images.thumb}
                  alt={item.name}
                  className="relative z-2 inline h-auto w-117 align-baseline mb:w-70"
                />
              </button>
            );
          })}
          <button
            type="button"
            aria-label="Tướng sau"
            onClick={() => setActiveIndex((activeIndex + 1) % total)}
            style={{ backgroundImage: `url(${ASSET_DIR}/btn-arrow-next.png)` }}
            className={`${ARROW_CLASS} -ml-25 mb:-ml-15`}
          />
        </div>
      </div>
    </SectionShell>
  );
}
