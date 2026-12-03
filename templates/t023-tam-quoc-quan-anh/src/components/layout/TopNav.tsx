"use client";

import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

import { type HeaderMenuItem, type MenuItem } from "@/content/navigation";
import { HOME_PATH } from "@/lib/urls";

import { MOBILE_MEDIA } from "../sections/section-props";

/**
 * LAYOUT/TopNav — thanh menu ngang cố định trên cùng, hiện từ 1024px (bản gốc: `layout/Header.tsx`).
 * Nằm NGOÀI khung co giãn nên dùng px thật, không bị scale.
 *
 * Block `top-nav`: logo + tên game bên trái (nhô xuống dưới thanh), menu ngang bên phải.
 * Mục đang xem có biểu tượng trang trí phía trên chữ.
 *
 * Mục menu: `sectionId` = cuộn tới section; `sectionId: null` = về trang chủ "/".
 * Dưới 1024px thay bằng MobileNavigation.
 */

const COMMON_DIR = "/assets/images/common";
const MOBILE_HEADER_DIR = "/assets/images/layout/mobile-header";
const ASSET_DIR = "/assets/images/layout/top-nav";
const LOGO_PC = `${COMMON_DIR}/logo-game.png`;
const LOGO_MOBILE = `${COMMON_DIR}/logo-game--mb.png`;
const GAME_NAME_PC = `${COMMON_DIR}/text-game-name.png`;
const GAME_NAME_MOBILE = `${COMMON_DIR}/text-game-name--mb.png`;
const PAYMENT_BUTTON_MOBILE = `${MOBILE_HEADER_DIR}/btn-payment--mb.png`;
const MENU_BUTTON_BG_MOBILE = `${MOBILE_HEADER_DIR}/bg-btn-menu--mb.png`;

interface TopNavProps {
  items: HeaderMenuItem[];
  /** id section đang được coi là hiện hành. */
  activeSectionId?: string;
  /** Gọi khi bấm một mục menu trỏ tới section (đã chặn hành vi mặc định). */
  onSelectSection: (sectionId: string) => void;
}

/** href của một mục menu. */
function getItemHref(item: MenuItem): string {
  return item.sectionId ? `#${item.sectionId}` : HOME_PATH;
}

export function TopNav({ items, activeSectionId, onSelectSection }: TopNavProps) {
  const router = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, item: MenuItem) => {
    // Tự cuộn mượt thay vì để trình duyệt nhảy tới hash.
    event.preventDefault();
    if (item.sectionId) onSelectSection(item.sectionId);
    else router.push(HOME_PATH);
  };

  // ===== Block: top-nav =====
  return (
    <section
      data-block="top-nav"
      className="fixed top-0 left-0 z-10 bg-black/85 justify-between items-center h-80 w-full nav-full:flex hidden"
    >
      <div></div>
      {/* Logo + tên game (nhô xuống dưới thanh header) */}
      <div className="absolute top-7 left-22 z-1">
        <div className="flex gap-17">
          <picture>
            <source media={MOBILE_MEDIA} srcSet={LOGO_MOBILE} />
            <img
              className="object-contain w-94 h-94 pc:w-108 pc:h-107"
              src={LOGO_PC}
              alt="Logo Game"
            />
          </picture>
          <picture className="pc:mt-19">
            <source media={MOBILE_MEDIA} srcSet={GAME_NAME_MOBILE} />
            <img className="object-contain" src={GAME_NAME_PC} alt="Game Name" />
          </picture>
          <img
            className="pc:hidden block object-contain"
            src={PAYMENT_BUTTON_MOBILE}
            alt="Tải Ngay"
          />
          <img
            className="pc:hidden block object-contain"
            src={MENU_BUTTON_BG_MOBILE}
            alt="Menu"
          />
        </div>
      </div>
      {/* Menu ngang */}
      <div className="pc:block hidden mr-29">
        <div className="flex items-center gap-x-8">
          <nav className="flex" aria-label="Menu chính">
            {items.map((item) => {
              const isActive =
                item.isInView ||
                (item.sectionId !== null && item.sectionId === activeSectionId);
              return (
                <a
                  key={item.label}
                  href={getItemHref(item)}
                  onClick={(event) => handleClick(event, item)}
                  className="text-[#c4c4c4] fs-24 font-normal flex items-center [&:last-child>.separate]:hidden relative"
                >
                  <div className="relative min-w-181 text-center">
                    {item.label}
                    {isActive && (
                      <img
                        className="absolute top-0 left-1/2 -translate-x-1/2 min-w-103"
                        src={`${ASSET_DIR}/icon-menu-active.png`}
                        alt=""
                      />
                    )}
                  </div>
                  <div className="ml-16 mx-8 separate">/</div>
                </a>
              );
            })}
          </nav>
        </div>
      </div>
    </section>
  );
}
