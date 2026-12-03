"use client";

import { useEffect, useState } from "react";

import { SECTION_NAV_ITEMS } from "@/content/navigation";

/**
 * LAYOUT/SectionNav — điều hướng "kim cương" cố định bên trái, CHỈ desktop, CHỈ trang chủ.
 * Bản gốc: `nav.side-menu` + hàm theo dõi cuộn trong main.js.
 *
 * Mục đang sáng = section cuối cùng có mép trên đã cuộn qua (trừ hao 80px).
 * Bấm một mục: cuộn mượt tới đầu section đó.
 */

/** Section được tính là "đã tới" khi mép trên còn cách đỉnh màn hình <= 80px. */
const ACTIVE_OFFSET_PX = 80;

const ICON_DIAMOND = "/assets/images/layout/section-nav/icon-diamond.png";
const ICON_DIAMOND_ACTIVE = "/assets/images/layout/section-nav/icon-diamond-active.png";

/** Đoạn kẻ đứt nối giữa các mục. */
function DotLine() {
  return (
    <div
      aria-hidden="true"
      className="my-5 ml-20 h-40 w-2 border-l border-dashed border-white"
    />
  );
}

/** Chỉ số section đang đứng, tính theo vị trí cuộn hiện tại. */
function findActiveIndex(): number {
  let activeIndex = 0;
  SECTION_NAV_ITEMS.forEach((item, index) => {
    const section = document.getElementById(item.sectionId);
    if (section && section.offsetTop - ACTIVE_OFFSET_PX <= window.scrollY) {
      activeIndex = index;
    }
  });
  return activeIndex;
}

export function SectionNav() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const handleScroll = () => setActiveIndex(findActiveIndex());
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const section = document.getElementById(sectionId);
    if (section) window.scrollTo({ top: section.offsetTop, behavior: "smooth" });
  };

  return (
    <nav
      data-block="section-nav"
      aria-label="Điều hướng theo section"
      className="fixed top-[20%] left-20 z-100 font-sans mb:hidden"
    >
      <DotLine />
      {SECTION_NAV_ITEMS.map((item, index) => {
        const isActive = index === activeIndex;
        return (
          <div key={item.sectionId}>
            <button
              type="button"
              aria-current={isActive}
              onClick={() => scrollToSection(item.sectionId)}
              className={`group fs-26 flex w-full cursor-pointer items-center gap-12 text-left font-bold text-white transition-[color,text-shadow] duration-200 select-none ${
                isActive
                  ? "text-shadow-[2px_2px_0_#e3a745,0_0_8px_#e3a745]"
                  : "text-shadow-[2px_2px_0_#222,0_0_8px_#000] hover:text-[#e3a745]"
              }`}
            >
              {/* 2 lớp ảnh kim cương: lớp sáng hiện khi mục đang chọn hoặc đang rê chuột */}
              <span
                style={{ backgroundImage: `url(${ICON_DIAMOND})` }}
                className="relative mr-6 block h-41 w-41 bg-contain bg-center bg-no-repeat"
              >
                <span
                  style={{ backgroundImage: `url(${ICON_DIAMOND_ACTIVE})` }}
                  className={`absolute inset-0 bg-contain bg-center bg-no-repeat ${
                    isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                />
              </span>
              <span>{item.label}</span>
            </button>
            <DotLine />
          </div>
        );
      })}
    </nav>
  );
}
