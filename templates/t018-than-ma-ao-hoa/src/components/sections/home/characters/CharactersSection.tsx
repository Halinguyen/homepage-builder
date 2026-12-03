"use client";

import { useRef, useState } from "react";
import type { Swiper as SwiperInstance } from "swiper";

import { useViewport } from "@/hooks/useViewport";

import { CharactersDesktop } from "./CharactersDesktop";
import { CharactersMobile } from "./CharactersMobile";

/**
 * SECTION/HOME/CharactersSection — giới thiệu 4 nhân vật (bản gốc: `SlideMain`).
 *
 * Section có HAI bản markup hoàn toàn khác nhau và chỉ render một bản theo
 * chiều rộng màn hình:
 *   - CharactersDesktop (> 768px) : cột nút chọn bên trái, mô tả + kỹ năng,
 *                                   ảnh nhân vật, video kỹ năng làm nền
 *   - CharactersMobile  (<= 768px): hàng nút chọn phía trên, ảnh nhân vật,
 *                                   mô tả "cách chơi" gắn với nhân vật
 *
 * File này giữ trạng thái dùng chung: nhân vật đang chọn và slider Swiper.
 * Dữ liệu tĩnh: src/content/characters.ts.
 */

export interface CharactersViewProps {
  /** Vị trí nhân vật đang chọn. */
  activeIndex: number;
  /** Chọn nhân vật (bấm nút) -> trượt slider tới nhân vật đó. */
  onSelect: (index: number) => void;
  /** Slider đã trượt xong sang nhân vật khác (tự chạy hoặc vuốt). */
  onSlideSettled: (index: number) => void;
  /** Nhận instance Swiper để điều khiển từ nút chọn. */
  onSwiperReady: (swiper: SwiperInstance) => void;
}

export function CharactersSection() {
  const { width, isDesktop } = useViewport();
  const [activeIndex, setActiveIndex] = useState(0);
  const swiperRef = useRef<SwiperInstance | null>(null);

  const handleSelect = (index: number) => {
    if (index === activeIndex) return;
    swiperRef.current?.slideToLoop(index);
    setActiveIndex(index);
  };

  const viewProps: CharactersViewProps = {
    activeIndex,
    onSelect: handleSelect,
    onSlideSettled: setActiveIndex,
    onSwiperReady: (swiper) => {
      swiperRef.current = swiper;
    },
  };

  if (width === 0) return null;
  return isDesktop ? <CharactersDesktop {...viewProps} /> : <CharactersMobile {...viewProps} />;
}
