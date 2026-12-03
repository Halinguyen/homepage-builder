"use client";

import { useState } from "react";

import { SiteLink } from "@/components/ui/SiteLink";
import { SITE } from "@/config/site.config";
import { MOBILE_MENU_ITEMS } from "@/content/navigation";
import { useGoHome } from "@/hooks/useGoHome";
import { useSiteImageProps } from "@/providers/SiteConfigProvider";

/**
 * LAYOUT/MobileNavigation — header mobile và menu toàn màn hình (bản gốc: phần mobile của `SlideBarTop`).
 * Nằm NGOÀI sân khấu được scale nên mọi số đo là px thật của màn hình.
 *
 * Block:
 *   - mobile-header : dải ảnh bên dưới thanh menu với icon game, nút tải, nút mở menu (chỉ <= 768px)
 *   - mobile-menu   : menu toàn màn hình, hiện khi bấm nút mở menu (bấm mục nào cũng đóng menu)
 */

const HEADER_DIR = "/assets/images/layout/mobile-header";

const MOBILE_MENU_LINK_CLASS =
  "px-20 py-16 fs-20 leading-28 font-normal border-b-[1px] border-muted w-full inline-block";

const FALLBACK_ICON_APP = `${HEADER_DIR}/icon-app.png`;

export function MobileNavigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const goHome = useGoHome();
  const iconApp = useSiteImageProps("siteLogoUrl", FALLBACK_ICON_APP);

  return (
    <>
      {/* ===== Block: mobile-header (ảnh nền quyết định chiều cao) ===== */}
      <header data-block="mobile-header" className="pc:hidden relative text-white">
        <img
          className="object-contain aspect-[768/132]"
          width={768}
          height={132}
          src={`${HEADER_DIR}/bg-header.png`}
          alt={SITE.name}
        />
        <div className="absolute top-0 left-0 flex bottom-0 right-0 px-28 gap-x-16">
          <div className="flex items-center justify-center">
            <img
              className="object-contain aspect-[98/98] h-full py-8"
              width={98}
              height={98}
              {...iconApp}
              alt={SITE.name}
            />
            <h3 className="fs-12 leading-16 text-nowrap font-medium">{SITE.name}</h3>
          </div>
          <div className="flex items-center gap-x-4">
            <SiteLink linkKey="linkOnlineMobile">
              <img
                className="object-contain aspect-[277/70] pc:scale-100 scale-[.8]"
                width={277}
                height={70}
                src={`${HEADER_DIR}/btn-download.png`}
                alt={SITE.name}
              />
            </SiteLink>
            <button
              type="button"
              aria-label="Mở menu"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`btn-mobile-menu ${isMenuOpen ? "active" : ""}`}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {/* ===== Block: mobile-menu ===== */}
      {isMenuOpen && (
        <nav
          data-block="mobile-menu"
          className="fixed z-20 bg-surface-dark w-full h-full top-104 left-0 bottom-0 right-0 text-white"
        >
          <ul className="w-full" onClick={() => setIsMenuOpen(false)}>
            <li>
              <button
                type="button"
                onClick={goHome}
                className={`${MOBILE_MENU_LINK_CLASS} text-start`}
              >
                Trang chủ
              </button>
            </li>
            {MOBILE_MENU_ITEMS.map((item) => (
              <li key={item.label}>
                {item.linkKey ? (
                  <SiteLink
                    linkKey={item.linkKey}
                    className={MOBILE_MENU_LINK_CLASS}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.label}
                  </SiteLink>
                ) : (
                  <a
                    href=""
                    className={MOBILE_MENU_LINK_CLASS}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
