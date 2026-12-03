"use client";

import { useEffect, useState } from "react";

import { SECTION_NAV_ITEMS } from "@/content/navigation";
import { HOME_SECTIONS } from "@/content/sections";

/**
 * LAYOUT/SectionNav — điều hướng chấm tròn cố định bên trái, CHỈ desktop, CHỈ trang chủ.
 * Bản gốc: `nav.nav-page` + phần "Nav Page" trong index.js.
 *
 * Mục đang sáng = section đang nằm ở dải giữa màn hình (bỏ 40% trên và 40% dưới).
 * Khi đang ở section hero thì không mục nào sáng.
 */

/** Chỉ tính section nằm trong 20% chiều cao ở giữa màn hình. */
const ACTIVE_ZONE_ROOT_MARGIN = "-40% 0px -40% 0px";

const ICON_DOT = "/assets/images/common/icon-dot.png";
const ICON_DOT_ACTIVE = "/assets/images/common/icon-dot-active.png";

export function SectionNav() {
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSectionId(entry.target.id);
        });
      },
      { threshold: 0, rootMargin: ACTIVE_ZONE_ROOT_MARGIN },
    );
    Object.values(HOME_SECTIONS).forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      data-block="section-nav"
      aria-label="Điều hướng theo section"
      className="fixed top-1/2 left-20 z-1001 -translate-y-1/2 mb:hidden"
    >
      {/* Đường kẻ dọc nối các chấm vẽ bằng ::before */}
      <ul className="relative pt-35 before:absolute before:top-0 before:left-10 before:z-1 before:block before:h-366 before:w-[2px] before:bg-[url(/assets/images/layout/section-nav/line-nav.png)] before:bg-cover before:bg-center before:bg-no-repeat before:content-['']">
        {SECTION_NAV_ITEMS.map((item) => {
          const isActive = item.sectionId === activeSectionId;
          return (
            <li
              key={item.sectionId}
              className="group relative z-2 mb-30 cursor-pointer transition-all duration-300 last:mb-0"
            >
              <a
                href={`#${item.sectionId}`}
                title={item.labelLines.join(" ")}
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
                  className={`fs-26 leading-[1.1] font-medium whitespace-nowrap text-white capitalize group-hover:text-[#ff0000] group-hover:text-shadow-[1px_1px_2px_#ff0000] ${
                    isActive
                      ? "text-shadow-[2px_1px_2px_#ff0000]"
                      : "text-shadow-[2px_1px_2px_#000]"
                  }`}
                >
                  {item.labelLines[0]}
                  <br />
                  {item.labelLines[1]}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
