"use client";

import { useEffect, useRef } from "react";

/**
 * LAYOUT/KeyboardSectionPager — chuyển section bằng phím mũi tên lên/xuống
 * (bản gốc: phần "scroll keyboard" trong `GlobalLayout`). Không render gì.
 *
 * Section tham gia phải có thuộc tính `data-pager` (hero và các section trang chủ).
 * Bỏ qua khi đang gõ trong ô nhập liệu.
 *
 * Khác bản gốc: bản gốc đánh dấu bằng class `section`; phần popup của landing
 * trong `GlobalLayout` đã bỏ.
 */

const SECTION_SELECTOR = "[data-pager]";

export function KeyboardSectionPager() {
  const sectionIndexRef = useRef(0);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isArrowUp = event.code === "ArrowUp";
      const isArrowDown = event.code === "ArrowDown";
      if (!isArrowUp && !isArrowDown) return;
      if ((event.target as HTMLElement | null)?.tagName === "INPUT") return;

      const sections = document.querySelectorAll<HTMLElement>(SECTION_SELECTOR);
      if (sections.length === 0) return;

      event.preventDefault();
      const nextIndex = isArrowUp
        ? Math.max(sectionIndexRef.current - 1, 0)
        : Math.min(sectionIndexRef.current + 1, sections.length - 1);
      sectionIndexRef.current = nextIndex;
      sections[nextIndex].scrollIntoView({ behavior: "smooth", block: "end" });
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return null;
}
