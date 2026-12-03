"use client";

import { useState } from "react";

import { NavAnchor } from "@/components/ui/NavAnchor";
import { SiteLink, type SiteLinkKey } from "@/components/ui/SiteLink";
import { STATIC_LINKS } from "@/config/site.config";
import { SIDE_MENU_LINKS } from "@/content/navigation";
import { toSafeUrl } from "@/lib/urls";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * LAYOUT/SideMenu — bảng nổi cố định bên phải, CHỈ desktop (bản gốc: `.right-menu`).
 *
 * Element (từ trên xuống): nút Nạp thẻ nhô lên trên khung, ảnh QR (URL từ API
 * config), 4 nút tải (iOS / Android / APK / PC), nhóm link chữ + logo Zalo.
 * Nút tai nhỏ bên trái (`isCollapsible`) thu bảng vào mép phải — chỉ trang chủ có.
 */

const ASSET_DIR = "/assets/images/layout/side-menu";

interface DownloadButton {
  linkKey: SiteLinkKey;
  image: string;
  alt: string;
}

const DOWNLOAD_BUTTONS: DownloadButton[] = [
  { linkKey: "downloadIosLink", image: "btn-ios.png", alt: "Download iOS" },
  { linkKey: "downloadAndroidLink", image: "btn-android.png", alt: "Download Android" },
  { linkKey: "downloadApkLink", image: "btn-apk.png", alt: "Download Apk" },
  { linkKey: "downloadPcLink", image: "btn-pc.png", alt: "Download PC" },
];

/** Link chữ có gạch trang trí bên dưới (vẽ bằng ::after). */
const TEXT_LINK_CLASS =
  "fs-18 relative block h-35 w-full leading-[calc(var(--spacing)*47)] font-medium text-[#3f5d94] transition-all duration-300 ease-[ease] hover:text-amber after:absolute after:bottom-[calc(var(--spacing)*-10)] after:left-1/2 after:block after:h-6 after:w-143 after:[transform:translate(-50%)] after:bg-[url(/assets/images/layout/side-menu/line-social.png)] after:bg-cover after:bg-center after:bg-no-repeat after:content-['']";
/** Mục cuối (Zalo): ẩn chữ, hiện logo. */
const LOGO_LINK_CLASS =
  "mx-auto mt-20 block h-28 w-66 bg-[url(/assets/images/layout/side-menu/logo-zalo.png)] bg-cover bg-center bg-no-repeat text-[0px] transition-all duration-300 ease-[ease] hover:scale-110 hover:brightness-120";

interface SideMenuProps {
  /** true ở trang chủ. */
  isHomePage: boolean;
  /** Hiện nút thu/mở bảng. */
  isCollapsible?: boolean;
}

export function SideMenu({ isHomePage, isCollapsible = false }: SideMenuProps) {
  const config = useSiteConfig();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const lastLinkIndex = SIDE_MENU_LINKS.length - 1;

  return (
    <aside
      data-block="side-menu"
      className={`fixed top-1/2 z-100 h-509 w-209 -translate-y-1/2 bg-[url(/assets/images/layout/side-menu/bg-side-menu.png)] bg-cover bg-center bg-no-repeat pt-36 pr-26 pl-32 transition-all duration-500 ease-[ease] mb:hidden ${
        isCollapsed ? "right-[calc(var(--spacing)*-185)]" : "right-20"
      }`}
    >
      {/* Nút thu/mở bảng */}
      {isCollapsible && (
        <button
          type="button"
          aria-label={isCollapsed ? "Mở menu" : "Thu menu"}
          aria-expanded={!isCollapsed}
          onClick={() => setIsCollapsed((current) => !current)}
          className="absolute top-1/2 -left-3 -z-1 block h-30 w-30 -translate-y-1/2 cursor-pointer rounded-l-[--spacing(5)] bg-[#5390d8]"
        >
          <span
            className={`absolute top-1/2 left-1/2 block h-10 w-10 bg-[url(/assets/images/layout/side-menu/icon-toggle-arrow.png)] bg-cover bg-center bg-no-repeat brightness-50 transition-all duration-300 ease-[ease] ${
              isCollapsed
                ? "[transform:translate(-50%,-50%)_rotate(180deg)]"
                : "[transform:translate(-50%,-50%)]"
            }`}
          />
        </button>
      )}

      {/* Nút nạp thẻ nhô lên trên khung */}
      <a
        href={STATIC_LINKS.payment}
        target="_blank"
        rel="noopener noreferrer"
        title="Nạp thẻ"
        className="absolute top-[calc(var(--spacing)*-195)] left-[calc(var(--spacing)*-17)] z-1 h-259 w-247 animate-btn-recharge transition-all duration-300 ease-[ease] hover:scale-105"
      >
        <img
          src={`${ASSET_DIR}/btn-payment.png`}
          alt="nap-the"
          className="block h-auto w-full"
        />
      </a>

      {/* Ảnh QR tải game */}
      <div className="relative z-2 mx-auto w-112 overflow-hidden rounded-[--spacing(7)] border-[3px] border-[#7190f0]">
        {config?.qrcodeImgLink && (
          <img
            data-api-source="hub:config"
            src={toSafeUrl(config.qrcodeImgLink)}
            alt="QR Code"
            className="block h-auto w-full"
          />
        )}
      </div>

      <div>
        {/* Nút tải game */}
        <div>
          {DOWNLOAD_BUTTONS.map((button) => (
            <SiteLink
              key={button.linkKey}
              linkKey={button.linkKey}
              className="mx-auto mt-9 block w-133 transition-all duration-300 ease-[ease] hover:scale-105 hover:brightness-120"
            >
              <img
                src={`${ASSET_DIR}/${button.image}`}
                alt={button.alt}
                className="block h-auto w-full"
              />
            </SiteLink>
          ))}
        </div>

        {/* Nhóm link chữ */}
        <div className="text-center">
          {SIDE_MENU_LINKS.map((item, index) => (
            <NavAnchor
              key={item.label}
              item={item}
              isHomePage={isHomePage}
              className={index === lastLinkIndex ? LOGO_LINK_CLASS : TEXT_LINK_CLASS}
            >
              {item.label}
            </NavAnchor>
          ))}
        </div>
      </div>
    </aside>
  );
}
