"use client";

import Link from "next/link";
import { useState } from "react";

import { SiteLink } from "@/components/ui/SiteLink";
import { type HeaderMenuItem, type MenuItem } from "@/content/navigation";
import { HOME_PATH } from "@/lib/urls";

import { MOBILE_MEDIA } from "../sections/section-props";

/**
 * LAYOUT/MobileNavigation — thanh header + menu thả xuống cho màn hình < 1024px
 * (bản gốc: `layout/Header.tsx`). Nằm NGOÀI khung co giãn nên dùng px thật.
 *
 * Block:
 *   - mobile-header: logo, tên game, nút "Nạp", nút mở menu (3 gạch, mở thành dấu X).
 *   - mobile-menu  : khung menu thả xuống khi bấm nút menu.
 *
 * Mục menu: `sectionId` = cuộn tới section; `sectionId: null` = về trang chủ "/".
 * Từ 1024px thay bằng TopNav.
 */

const COMMON_DIR = "/assets/images/common";
const ASSET_DIR = "/assets/images/layout/mobile-header";
const LOGO_PC = `${COMMON_DIR}/logo-game.png`;
const LOGO_MOBILE = `${COMMON_DIR}/logo-game--mb.png`;
const GAME_NAME_PC = `${COMMON_DIR}/text-game-name.png`;
const GAME_NAME_MOBILE = `${COMMON_DIR}/text-game-name--mb.png`;
const PAYMENT_BUTTON_MOBILE = `${ASSET_DIR}/btn-payment--mb.png`;
const MENU_BUTTON_BG_MOBILE = `${ASSET_DIR}/bg-btn-menu--mb.png`;

interface MobileNavigationProps {
  items: HeaderMenuItem[];
}

/** href của một mục menu. */
function getItemHref(item: MenuItem): string {
  return item.sectionId ? `#${item.sectionId}` : HOME_PATH;
}

export function MobileNavigation({ items }: MobileNavigationProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const toggleMenu = () => setIsMenuOpen((isOpen) => !isOpen);

  return (
    <>
      {/* ===== Block: mobile-header ===== */}
      <section
        data-block="mobile-header"
        className="nav-full:hidden block bg-black/85 h-100 fixed top-0 left-0 right-0 z-10"
      >
        <div className="max-w-644 mx-auto flex items-center justify-between h-full gap-x-8 px-16 py-8">
          <div className="flex gap-4">
            <Link href={HOME_PATH} className="relative">
              <picture>
                <source media={MOBILE_MEDIA} srcSet={LOGO_MOBILE} />
                <img
                  className="object-contain"
                  width={100}
                  height={100}
                  src={LOGO_PC}
                  alt="Logo Game"
                />
              </picture>
            </Link>
            <picture className="mt-4">
              <source media={MOBILE_MEDIA} srcSet={GAME_NAME_MOBILE} />
              <img className="object-contain" src={GAME_NAME_PC} alt="Game Name" />
            </picture>
          </div>
          {/* Nút Nạp */}
          <div className="flex grow justify-between">
            <SiteLink linkKey="pagePaymentUrl" className="relative">
              <img
                className="nav-full:hidden block object-contain"
                src={PAYMENT_BUTTON_MOBILE}
                alt=""
              />
              <span className="absolute text-white top-1/2 -translate-x-1/2 -translate-y-1/2 left-1/2 fs-20 leading-28">
                Nạp
              </span>
            </SiteLink>
          </div>
          {/* Nút mở/đóng menu: 3 gạch, khi mở thành dấu X (style btn-mobile-menu) */}
          <div className="relative">
            <img
              className="nav-full:hidden block object-contain"
              src={MENU_BUTTON_BG_MOBILE}
              alt="Menu"
            />
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 left-1/2">
              <button
                type="button"
                tabIndex={-1}
                aria-label="Mở menu"
                aria-expanded={isMenuOpen}
                onClick={toggleMenu}
                className={`btn-mobile-menu ${isMenuOpen ? "active" : ""} aspect-[35/26]`}
              >
                <span />
                <span />
                <span />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Block: mobile-menu ===== */}
      <section
        data-block="mobile-menu"
        className={`absolute top-110 right-[5%] z-40 transition-all duration-300 ${
          isMenuOpen ? "block" : "hidden"
        }`}
      >
        <div className="relative">
          <div className="text-white flex flex-col mobile-menu-frame flex items-center">
            {items.map((item) => (
              <a
                key={item.label}
                href={getItemHref(item)}
                className="fs-20 px-35 w-full flex items-center"
                onClick={toggleMenu}
              >
                <span
                  className={`inline-block underline w-[98%] text-center py-20 px-8 whitespace-nowrap scale-125 ${
                    item.isInView ? "bg-[#a18046]" : ""
                  }`}
                >
                  {item.label}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
