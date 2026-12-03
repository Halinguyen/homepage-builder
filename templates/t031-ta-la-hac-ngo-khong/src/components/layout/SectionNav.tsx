"use client";

import { useEffect, useState } from "react";

import { SECTION_NAV_ITEMS } from "@/content/navigation";

/**
 * LAYOUT/SectionNav — điều hướng chấm tròn cố định bên trái, CHỈ desktop, CHỈ trang chủ.
 * Bản gốc: `nav.nav-page` + hàm `updateActiveNavOnScroll()` trong index.js.
 *
 * Mục đang sáng = section chứa đường ngang nằm ở 1/3 chiều cao màn hình.
 */

/** Vị trí đường kiểm tra, tính theo tỉ lệ chiều cao màn hình (bản gốc: height / 3). */
const ACTIVE_LINE_RATIO = 1 / 3;
/** Gộp các sự kiện cuộn liên tiếp (bản gốc: setTimeout 10ms). */
const SCROLL_DEBOUNCE_MS = 10;

const ICON_DOT = "/assets/images/common/icon-dot.png";
const ICON_DOT_ACTIVE = "/assets/images/common/icon-dot-active.png";

/** Tìm section đang chứa đường kiểm tra; `null` nếu không có. */
function findActiveSectionId(): string | null {
  const activeLine = window.innerHeight * ACTIVE_LINE_RATIO;
  const activeItem = SECTION_NAV_ITEMS.find(({ sectionId }) => {
    const rect = document.getElementById(sectionId)?.getBoundingClientRect();
    return rect !== undefined && activeLine >= rect.top && activeLine < rect.bottom;
  });
  return activeItem?.sectionId ?? null;
}

export function SectionNav() {
  const [activeSectionId, setActiveSectionId] = useState<string>(
    SECTION_NAV_ITEMS[0].sectionId,
  );

  useEffect(() => {
    let timeoutId: number | undefined;
    const updateActiveSection = () => {
      const sectionId = findActiveSectionId();
      if (sectionId) setActiveSectionId(sectionId);
    };
    const handleScroll = () => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(updateActiveSection, SCROLL_DEBOUNCE_MS);
    };

    // capture = true: trang cuộn trên <body> nên sự kiện scroll không nổi lên window.
    window.addEventListener("scroll", handleScroll, true);
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.clearTimeout(timeoutId);
    };
  }, []);

  return (
    <nav
      data-block="section-nav"
      aria-label="Điều hướng theo section"
      className="fixed top-[33%] left-20 z-1001 -translate-y-1/2 mb:hidden"
    >
      {/* Đường kẻ dọc nối các chấm vẽ bằng ::before */}
      <ul className="relative pt-35 before:absolute before:top-0 before:left-10 before:z-1 before:block before:h-366 before:w-[2px] before:bg-[url(/assets/images/layout/section-nav/line-nav.png)] before:bg-size-[100%_100%] before:bg-center before:bg-no-repeat before:content-['']">
        {SECTION_NAV_ITEMS.map((item) => {
          const isActive = item.sectionId === activeSectionId;
          return (
            <li
              key={item.sectionId}
              className="group relative z-2 mb-40 cursor-pointer transition-all duration-300 last:mb-0"
            >
              <a
                href={`#${item.sectionId}`}
                title={item.label}
                onClick={() => setActiveSectionId(item.sectionId)}
                className="flex items-center gap-10 hover:transform-none"
              >
                <span
                  style={{
                    backgroundImage: `url(${isActive ? ICON_DOT_ACTIVE : ICON_DOT})`,
                  }}
                  className="block h-22 w-22 shrink-0 rounded-[--spacing(22)] bg-contain bg-center bg-no-repeat"
                />
                <span
                  className={`fs-26 leading-[1.1] font-medium whitespace-nowrap text-white capitalize group-hover:text-primary group-hover:text-shadow-[1px_1px_2px_#ff0000] ${
                    isActive
                      ? "text-shadow-[2px_1px_2px_#ff0000]"
                      : "text-shadow-[2px_1px_2px_#000]"
                  }`}
                >
                  {item.label}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
