"use client";

import { useState } from "react";

import { NavAnchor } from "@/components/ui/NavAnchor";
import { SITE, STATIC_LINKS } from "@/config/site.config";
import { MOBILE_MENU_ITEMS } from "@/content/navigation";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { toSafeUrl } from "@/lib/urls";
import type { SiteConfig } from "@/lib/vtvlive-sdk/index";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * LAYOUT/MobileNavigation — thanh header cố định + menu trượt từ trái, CHỈ hiện ở mobile (<= 1024px).
 * Bản gốc: `.menu-top-mobile` + `.menu-left-mobile` trong `_HomeLayout.cshtml`.
 *
 * Component chỉ hiển thị ở mobile nên mọi số đo là px của thiết kế mobile 768.
 *
 * Block:
 *   - mobile-header   : nút mở menu, icon game, tên + ngày ra mắt, nút tải game
 *   - mobile-menu     : bảng menu trượt từ trái (6 mục)
 * Element:
 *   - download-notice : hộp thông báo khi chưa có link tải cho thiết bị
 *
 * Nút tải game:
 *   - Trang chủ: dò thiết bị (Android / iOS / Windows) rồi mở link tương ứng từ API config.
 *   - Trang tin: mở thẳng OneLink cố định (STATIC_LINKS.oneLinkDownload).
 */

type DeviceType = "android" | "ios" | "windows" | "unknown";

const HEADER_DIR = "/assets/images/layout/mobile-header";
const ICON_APP = "/assets/images/common/icon-app.png";
const HAMBURGER_BAR_CLASS = "block h-10 w-full rounded-[--spacing(10)]";

/** Nhận diện thiết bị theo user agent (giống `getDeviceType()` của bản gốc; Mac tính là iOS). */
function detectDeviceType(): DeviceType {
  const userAgent = navigator.userAgent;
  if (/android/i.test(userAgent)) return "android";
  if (/iPad|iPhone|iPod/.test(userAgent)) return "ios";
  if (/Windows/i.test(userAgent)) return "windows";
  if (/Macintosh|MacIntel|MacPPC|Mac68K/.test(userAgent)) return "ios";
  return "unknown";
}

/** Link tải theo thiết bị; `null` nếu thiết bị không được hỗ trợ. */
function pickDownloadLink(
  config: SiteConfig | null,
  device: DeviceType,
): string | null {
  if (device === "android") return config?.downloadAndroidLink ?? "";
  if (device === "ios") return config?.downloadIosLink ?? "";
  if (device === "windows") return config?.downloadPcLink ?? "";
  return null;
}

interface MobileNavigationProps {
  /** true ở trang chủ: anchor dạng "#section", nút tải dò theo thiết bị. */
  isHomePage: boolean;
}

export function MobileNavigation({ isHomePage }: MobileNavigationProps) {
  const config = useSiteConfig();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);

  useBodyScrollLock(isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  /** Trang chủ: mở link tải theo thiết bị, không có link thì hiện thông báo. */
  const handleDownloadGame = () => {
    const link = pickDownloadLink(config, detectDeviceType());
    if (link === null) {
      window.alert(
        "Unsupported device type. Please visit the website on a mobile or Windows device.",
      );
      return;
    }
    const safeLink = toSafeUrl(link);
    if (safeLink === "#") {
      setIsNoticeOpen(true);
      return;
    }
    window.open(safeLink, "_blank", "noopener,noreferrer");
  };

  const downloadImage = (
    <img
      src={`${HEADER_DIR}/btn-download.png`}
      alt="Tải game"
      className="block h-auto w-full"
    />
  );

  return (
    <>
      {/* ===== Block: mobile-header ===== */}
      <header
        data-block="mobile-header"
        className="fixed top-0 left-0 z-10 hidden h-120 w-full items-center justify-between bg-[#1c1041] p-10 mb:flex"
      >
        <button
          type="button"
          aria-label="Mở menu"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
          className="flex h-60 w-70 cursor-pointer flex-col justify-center gap-10 p-5"
        >
          <span className={`${HAMBURGER_BAR_CLASS} bg-white`} />
          <span className={`${HAMBURGER_BAR_CLASS} bg-white`} />
          <span className={`${HAMBURGER_BAR_CLASS} bg-white`} />
        </button>

        <div className="w-96">
          <img src={ICON_APP} alt="icon game" className="block h-auto w-full" />
        </div>

        <div className="fs-24 w-237 text-white capitalize">
          <div>{SITE.name}</div>
          <div className="fs-17 text-[#04ffea]">{SITE.launchNote}</div>
        </div>

        {isHomePage ? (
          <button
            type="button"
            onClick={handleDownloadGame}
            className="block w-318 cursor-pointer"
          >
            {downloadImage}
          </button>
        ) : (
          <a
            href={STATIC_LINKS.oneLinkDownload}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-318"
          >
            {downloadImage}
          </a>
        )}
      </header>

      {/* ===== Block: mobile-menu ===== */}
      <nav
        data-block="mobile-menu"
        aria-label="Menu mobile"
        className={`fixed top-0 z-999 hidden h-1625 w-463 bg-[url(/assets/images/layout/mobile-menu/bg-mobile-menu.jpg)] bg-cover bg-center bg-no-repeat px-15 py-20 transition-all duration-700 ease-in-out mb:block ${
          isMenuOpen ? "visible left-0 opacity-100" : "invisible left-[-100%] opacity-0"
        }`}
      >
        {/* Nút đóng: hai thanh bắt chéo thành dấu X.
            Đệm 1px 6px là đệm mặc định của thẻ button mà bản gốc không xoá. */}
        <button
          type="button"
          aria-label="Đóng menu"
          onClick={closeMenu}
          className="-mt-12 -ml-12 flex h-80 w-80 cursor-pointer flex-col justify-center px-[6px] py-[1px]"
        >
          <span
            className={`${HAMBURGER_BAR_CLASS} bg-[#00fffc] [transform:translateY(calc(var(--spacing)*2))_rotate(45deg)]`}
          />
          <span
            className={`${HAMBURGER_BAR_CLASS} bg-[#00fffc] [transform:translateY(calc(var(--spacing)*-8))_rotate(-45deg)]`}
          />
        </button>

        <div className="mx-auto my-20 w-200">
          <img src={ICON_APP} alt="icon game" className="block h-auto w-full" />
        </div>

        <ul className="mt-10 px-15">
          {MOBILE_MENU_ITEMS.map((item) => (
            <li
              key={item.label}
              onClick={closeMenu}
              className="relative flex items-center gap-10 border-b-[length:--spacing(2)] border-[#150b2f] py-25 after:absolute after:bottom-0 after:left-0 after:block after:h-2 after:w-full after:bg-[#484bb0] after:content-[''] last:border-b-0 last:after:hidden"
            >
              <span className="block h-42 w-42">
                <img
                  src={`/assets/images/common/icon-${item.icon}.png`}
                  alt=""
                  className="block h-auto w-full"
                />
              </span>
              <NavAnchor
                item={item}
                isHomePage={isHomePage}
                className="fs-37 block text-white"
              >
                {item.label}
              </NavAnchor>
            </li>
          ))}
        </ul>
      </nav>

      {/* ===== Block: download-notice (kích thước cố định px như bản gốc) ===== */}
      {isNoticeOpen && (
        <div
          data-element="download-notice"
          role="alertdialog"
          aria-label="Thông báo"
          className="fixed top-1/2 left-1/2 z-9999 w-full rounded-[15px] bg-black/50 p-[15px] text-center leading-[1.6rem] text-white [transform:translate(-50%,-50%)_scale(0.9)] md:w-[500px]"
        >
          <div>
            <h2 className="text-[1.5em] font-bold">THÔNG BÁO</h2>
            <p>{SITE.downloadNotice}</p>
            <button
              type="button"
              onClick={() => setIsNoticeOpen(false)}
              className="mt-[10px] cursor-pointer rounded-[5px] bg-[#f0f0f0] px-[15px] py-[8px] text-[13.3333px] leading-normal text-black [font-family:revert]"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </>
  );
}
