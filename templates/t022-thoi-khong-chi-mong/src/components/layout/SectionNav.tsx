"use client";

import { useEffect, useState } from "react";

import { HOME_PATH, buildSectionAnchor } from "@/lib/urls";

/**
 * LAYOUT/SectionNav — hai nút nổi điều hướng của mọi trang.
 * Bản gốc: `.btn-rank` + `.btn-goTop`.
 *
 * Block: section-nav. Element:
 *   - btn-ranking: nút ảnh "Bảng xếp hạng" cố định bên trái, nhún lên xuống, CHỈ desktop.
 *   - btn-go-top : nút "TOP" góc phải dưới, hiện khi đã cuộn quá 200px.
 */

/** Cuộn quá ngưỡng này (px) thì hiện nút TOP. */
const GO_TOP_THRESHOLD_PX = 200;

interface SectionNavProps {
  /** true ở trang chủ: nút xếp hạng dùng anchor "#..." thay vì "/#...". */
  isHomePage: boolean;
}

export function SectionNav({ isHomePage }: SectionNavProps) {
  const [isGoTopVisible, setIsGoTopVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsGoTopVisible(window.scrollY > GO_TOP_THRESHOLD_PX);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const rankingHref = buildSectionAnchor("ranking", isHomePage ? "" : HOME_PATH);

  return (
    <div data-block="section-nav">
      <a
        href={rankingHref}
        title="Bảng xếp hạng"
        data-element="btn-ranking"
        className="fixed top-1/2 left-20 z-10 h-338 w-239 [transform:translateY(-50%)] animate-btn-rank cursor-pointer transition-all duration-300 ease-[ease] mb:hidden"
      >
        <img
          src="/assets/images/layout/section-nav/btn-ranking.png"
          alt="bang-xep-hang"
          className="block h-auto w-full"
        />
      </a>

      <button
        type="button"
        aria-label="Lên đầu trang"
        data-element="btn-go-top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`fs-15 fixed right-20 bottom-20 z-10 h-40 w-40 cursor-pointer rounded-[--spacing(5)] border-[length:0.0520833333vw] border-white bg-[#0c1935] text-center leading-[calc(var(--spacing)*40)] text-white transition-all duration-300 ease-[ease] hover:scale-110 hover:bg-[#0e2968] hover:brightness-120 mb:fs-17 mb:pl-2 ${
          isGoTopVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        TOP
      </button>
    </div>
  );
}
