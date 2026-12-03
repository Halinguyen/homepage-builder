"use client";

import Link from "next/link";
import { useState } from "react";

import { NavAnchor } from "@/components/ui/NavAnchor";
import { SITE, STATIC_LINKS } from "@/config/site.config";
import { MOBILE_MENU_ITEMS } from "@/content/navigation";
import { HOME_PATH } from "@/lib/urls";

/**
 * LAYOUT/MobileNavigation — thanh header cố định + menu trượt, CHỈ hiện ở mobile (<= 1024px).
 * Bản gốc: `.menu-top-mobile` + `.menu-right-mobile`.
 *
 * Component chỉ hiển thị ở mobile nên mọi số đo là px của thiết kế mobile 768.
 *
 * Block:
 *   - mobile-header: icon game, tên + ngày ra mắt, nút tải, nút mở menu (3 gạch)
 *   - mobile-menu  : bảng menu trượt từ phải, có nút đóng (dấu X)
 * Giống bản gốc: bấm vào một mục menu KHÔNG tự đóng bảng menu.
 */

const ICON_GAME = "/assets/images/common/icon-game.png";
const MENU_ICON_DIR = "/assets/images/layout/mobile-menu";

/** Một gạch của nút 3 gạch / dấu X. */
const BAR_CLASS = "block h-10 w-full rounded-[--spacing(10)] bg-white transition-all duration-300 ease-[ease]";

export function MobileNavigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      {/* ===== Block: mobile-header ===== */}
      <header
        data-block="mobile-header"
        className="fixed top-0 left-0 z-10 hidden h-120 w-full items-center justify-between bg-[#211f1f] p-10 font-sans mb:flex"
      >
        <div className="w-96">
          <Link href={HOME_PATH} title={SITE.name}>
            <img src={ICON_GAME} alt="icon game" className="block h-auto w-full" />
          </Link>
        </div>
        <div className="fs-24 w-370 text-[#f3e491] capitalize">
          <div>{SITE.name}</div>
          <div className="fs-20 font-normal text-white">{SITE.launchNote}</div>
        </div>
        <a
          href={STATIC_LINKS.downloadMobile}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-179"
        >
          <img
            src="/assets/images/layout/mobile-header/btn-download.png"
            alt="icon download"
            className="block h-auto w-full"
          />
        </a>
        <button
          type="button"
          aria-label="Mở menu"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
          className="flex h-60 w-70 cursor-pointer flex-col justify-center gap-10 p-5"
        >
          <span className={BAR_CLASS} />
          <span className={BAR_CLASS} />
          <span className={BAR_CLASS} />
        </button>
      </header>

      {/* ===== Block: mobile-menu (trượt vào từ mép phải) ===== */}
      <nav
        data-block="mobile-menu"
        aria-label="Menu mobile"
        className={`fixed top-0 z-999 hidden h-1625 w-463 bg-[#211f1f] px-15 py-20 transition-all duration-700 ease-in-out mb:block ${
          isMenuOpen ? "visible right-0 opacity-100" : "invisible right-[-100%] opacity-0"
        }`}
      >
        {/* Nút đóng: 2 gạch xoay chéo thành dấu X */}
        <button
          type="button"
          aria-label="Đóng menu"
          onClick={() => setIsMenuOpen(false)}
          className="-mt-12 -ml-12 flex h-80 w-80 cursor-pointer flex-col justify-center"
        >
          <span className={`${BAR_CLASS} [transform:translateY(calc(var(--spacing)*2))_rotate(45deg)]`} />
          <span className={`${BAR_CLASS} [transform:translateY(calc(var(--spacing)*-8))_rotate(-45deg)]`} />
        </button>

        <div className="mx-auto w-200">
          <Link href={HOME_PATH} title={SITE.name}>
            <img src={ICON_GAME} alt="icon game" className="block h-auto w-full" />
          </Link>
        </div>

        <ul className="mt-10 px-15">
          {MOBILE_MENU_ITEMS.map((item) => (
            <li
              key={item.label}
              className="relative flex items-center gap-10 border-b-[length:--spacing(2)] border-[#150b2f] py-25 after:absolute after:bottom-0 after:left-0 after:block after:h-2 after:w-full after:bg-[#484bb0] after:content-[''] last:border-b-0 last:after:hidden"
            >
              <span className="block h-42 w-42">
                <img
                  src={`${MENU_ICON_DIR}/icon-${item.icon}.png`}
                  alt=""
                  className="block h-auto w-full"
                />
              </span>
              <NavAnchor item={item} className="fs-37 block text-white">
                {item.label}
              </NavAnchor>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
