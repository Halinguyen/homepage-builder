"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

import { ShineImage } from "@/components/ui/ShineImage";
import { SiteLink, type SiteLinkKey } from "@/components/ui/SiteLink";
import { SITE } from "@/config/site.config";
import { MOBILE_MENU_ITEMS, type MobileMenuItem } from "@/content/navigation";
import { MENU_ICONS } from "@/content/mobile-menu-icons";
import { getDeviceOs } from "@/lib/device";
import { apiImageAttrs } from "@/lib/api-marker";
import { HOME_PATH, toSafeUrl } from "@/lib/urls";
import { useSiteConfig } from "@/providers/SiteConfigProvider";


/**
 * LAYOUT/MobileNavigation — thanh header + menu trượt, CHỈ hiện ở mobile (< 769px).
 * Bản gốc: `layout/HeaderHome.tsx`.
 *
 * Nằm NGOÀI ScaleLayout nên kích thước dùng vw (thiết kế mobile rộng 768px)
 * và px thật, không phải px thiết kế.
 *
 * Block:
 *   - mobile-header: logo game, tên game, nút tải (link theo thiết bị), nút mở menu
 *   - mobile-menu  : lớp phủ mờ + bảng menu trượt từ phải
 */

/** Logo dùng khi API config chưa có `site_logo_url`. */
const FALLBACK_LOGO = "/assets/images/common/icon-app.png";
/** Màu của mục menu đang ở đúng trang. */
const ACTIVE_COLOR = "#efe0a2";

const MENU_LINK_CLASS = "flex gap-8 border-b border-b-[#818181] py-[3.125vw]";

/** Link tải game theo hệ điều hành: Android -> Google Play, iOS -> App Store, còn lại -> APK. */
function useDownloadLinkKey(): SiteLinkKey {
  const deviceOs = useSyncExternalStore(
    () => () => {},
    getDeviceOs,
    () => "PC" as const,
  );
  if (deviceOs === "ADR") return "downloadAndroidLink";
  if (deviceOs === "IOS") return "downloadIosLink";
  return "downloadApkLink";
}

interface MobileNavigationProps {
  /** Đường dẫn trang đang hiển thị (vd: HOME_PATH), dùng để tô màu mục menu tương ứng. */
  currentPath: string;
}

export function MobileNavigation({ currentPath }: MobileNavigationProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const config = useSiteConfig();
  const downloadLinkKey = useDownloadLinkKey();

  const logoSrc = config?.siteLogoUrl ? toSafeUrl(config.siteLogoUrl) : FALLBACK_LOGO;
  const toggleMenu = () => setIsMenuOpen((isOpen) => !isOpen);

  return (
    <>
      {/* ===== Block: mobile-header ===== */}
      <section data-block="mobile-header" className="block bg-[#430c07] pc:hidden">
        <div className="mx-auto flex h-full items-center justify-between gap-x-4 px-[8%] py-[1%]">
          <div className="flex items-center gap-16">
            <Link href={HOME_PATH} className="relative">
              <ShineImage
                className="aspect-square w-[13.021vw] object-contain"
                {...apiImageAttrs("hub:config", Boolean(config?.siteLogoUrl))}
                src={logoSrc}
                alt="Icon logo"
              />
            </Link>
            <h1 className="text-[2.906vw] text-white uppercase">
              {SITE.nameLines[0]} <br /> {SITE.nameLines[1]}
            </h1>
          </div>

          <SiteLink
            linkKey={downloadLinkKey}
            hasComingSoonAlert
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-block w-[29.948vw]"
          >
            <img
              className="aspect-230/74"
              src="/assets/images/layout/mobile-header/btn-download.webp"
              alt="download"
            />
          </SiteLink>

          <button
            type="button"
            aria-label={isMenuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={isMenuOpen}
            onClick={toggleMenu}
            className={`btn-mobile-menu aspect-45/31 ${isMenuOpen ? "active" : ""}`}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </section>

      {/* ===== Block: mobile-menu ===== */}
      {/* Lớp phủ mờ: bấm để đóng */}
      <div
        data-element="mobile-menu-overlay"
        onClick={toggleMenu}
        className={`fixed inset-0 z-30 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
          isMenuOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      />

      <section
        data-block="mobile-menu"
        className={`fixed top-0 right-0 z-40 h-full w-[43%] overflow-y-auto bg-[#000000E5] px-24 transition-transform duration-300 ${
          isMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="absolute top-20 right-20" onClick={toggleMenu}>
          <svg width="16" height="16" viewBox="0 0 23 23" fill="none">
            <path
              d="M21.5 1.5L1.5 21.5M1.5 1.5L21.5 21.5"
              stroke="white"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="mt-60 flex flex-col text-[2.906vw] font-semibold tracking-wider text-white">
          <div className="mx-auto flex">
            <div className="relative">
              <ShineImage
                className="aspect-square w-[17.448vw] object-contain"
                {...apiImageAttrs("hub:config", Boolean(config?.siteLogoUrl))}
                src={logoSrc}
                alt="Icon logo"
              />
            </div>
          </div>

          {MOBILE_MENU_ITEMS.map((item) => (
            <MobileMenuLink
              key={item.label}
              item={item}
              isActive={item.activePath === currentPath}
            />
          ))}
        </div>
      </section>
    </>
  );
}

/** Element: một dòng trong menu mobile (icon SVG + nhãn). */
function MobileMenuLink({
  item,
  isActive,
}: {
  item: MobileMenuItem;
  isActive: boolean;
}) {
  const icon = MENU_ICONS[item.icon];
  const className = `${MENU_LINK_CLASS} ${item.isIconCentered ? "items-center" : ""}`;
  const content = (
    <>
      <svg width={icon.width} height={icon.height} viewBox={icon.viewBox} fill="none">
        {icon.paths.map((path) => (
          <path key={path} d={path} fill={isActive ? ACTIVE_COLOR : "white"} />
        ))}
      </svg>
      <span style={isActive ? { color: ACTIVE_COLOR } : undefined}>{item.label}</span>
    </>
  );

  if (item.linkKey) {
    return (
      <SiteLink linkKey={item.linkKey} className={className}>
        {content}
      </SiteLink>
    );
  }
  return (
    <a href={item.href} className={className}>
      {content}
    </a>
  );
}
