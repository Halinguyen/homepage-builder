"use client";

import Link from "next/link";
import { useState } from "react";

import { NavAnchor } from "@/components/ui/NavAnchor";
import { SiteLink } from "@/components/ui/SiteLink";
import { SITE } from "@/config/site.config";
import { MOBILE_MENU_ITEMS } from "@/content/navigation";

/**
 * LAYOUT/MobileNavigation — thanh header cố định + menu trượt, CHỈ hiện ở mobile (<= 1024px).
 * Bản gốc: `_HeaderMobile.cshtml` (`.header-mobile`) + `_MenuMobile.cshtml` (`.menu-mobile`).
 *
 * Component chỉ hiển thị ở mobile nên mọi số đo là px của thiết kế mobile 1024.
 *
 * Block:
 *   - mobile-header: icon game, tên + ngày ra mắt, nút tải (link từ API config), nút mở menu
 *   - mobile-menu  : lớp phủ tối + bảng menu trượt từ phải
 */

const ICON_DIR = "/assets/images/layout/mobile-menu";
const HEADER_DIR = "/assets/images/layout/mobile-header";

export function MobileNavigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <>
      {/* ===== Block: mobile-header ===== */}
      <header
        data-block="mobile-header"
        className="fixed top-0 left-0 z-1100 hidden h-120 w-full bg-[#211f1f] mb:block"
      >
        <div className="flex h-full w-full items-center justify-between px-40">
          {/* Trái: icon game + tên game (bản gốc trỏ icon về trang landing; template trỏ về trang chủ) */}
          <div className="flex items-center gap-15">
            <Link href="/">
              <img
                src="/assets/images/common/icon-app.webp"
                alt={SITE.name}
                className="inline w-100 overflow-hidden rounded-[--spacing(20)] align-baseline"
              />
            </Link>
            <div className="fs-24 flex flex-col leading-[1.1] text-[#f3e491]">
              <span>{SITE.name}</span>
              <span className="fs-20 text-white">{SITE.launchNote}</span>
            </div>
          </div>

          {/* Phải: nút tải game + nút mở menu */}
          <div className="flex items-center gap-60">
            <SiteLink linkKey="linkHeaderHomepage" className="w-300">
              <img
                src={`${HEADER_DIR}/btn-download.webp`}
                alt={`Tải Game ${SITE.name}`}
                className="inline w-full align-baseline"
              />
            </SiteLink>
            <button
              type="button"
              aria-label="Mở menu"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen(true)}
              className="w-60 cursor-pointer p-0"
            >
              <img
                src={`${HEADER_DIR}/btn-menu.png`}
                alt="Nút Menu"
                className="inline w-full align-baseline"
              />
            </button>
          </div>
        </div>
      </header>

      {/* ===== Block: mobile-menu ===== */}
      <div
        data-block="mobile-menu"
        className={`fixed top-0 left-0 z-1200 hidden h-full w-full transition-all duration-300 mb:block ${
          isMenuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {/* Lớp phủ tối: bấm để đóng */}
        <div
          onClick={closeMenu}
          className={`absolute top-0 left-0 h-full w-full bg-black/45 transition-all duration-300 ${
            isMenuOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Bảng menu trượt từ phải */}
        <nav
          aria-label="Menu mobile"
          className={`absolute top-0 right-0 flex h-full w-320 flex-col items-center bg-[#111] pt-80 transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
            isMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Nút đóng: giữ font mặc định của trình duyệt như bản gốc */}
          <button
            type="button"
            aria-label="Đóng menu"
            onClick={closeMenu}
            className="fs-60 absolute top-30 right-30 cursor-pointer [font-family:revert] leading-none text-white"
          >
            &times;
          </button>

          <div className="mb-40 w-135">
            <img
              src="/assets/images/common/icon-app--mb.webp"
              alt="Logo"
              className="inline w-full rounded-[--spacing(25)] align-baseline"
            />
          </div>

          <ul className="w-full overflow-scroll px-45">
            {MOBILE_MENU_ITEMS.map((item) => (
              <li
                key={item.label}
                className="relative w-full border-b border-[#464647]"
              >
                <NavAnchor
                  item={item}
                  onClick={closeMenu}
                  className="fs-25 flex items-center gap-10 py-40 text-white hover:text-[#fcedac]"
                >
                  <i
                    style={{ backgroundImage: `url(${ICON_DIR}/icon-${item.icon}.png)` }}
                    className="flex h-39 w-40 items-center justify-center bg-contain bg-center bg-no-repeat"
                  />
                  {item.label}
                </NavAnchor>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
