"use client";

import { STATIC_LINKS } from "@/config/site.config";
import { apiImageAttrs } from "@/lib/api-marker";
import { toSafeUrl } from "@/lib/urls";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * BLOCK/announcement/DownloadBlock — hàng tải game (bản gốc: `.download-menu`).
 *
 * Element (trái sang phải):
 *   - nút Chơi ngay (ảnh lớn, có vệt sáng quét qua lại)
 *   - khung tải game: icon app (từ API config `siteLogoUrl`), cột 2 nút iOS / Android
 *     (vệt sáng chạy ngang, hai nút chạy ngược chiều nhau), nút tải file APK
 * Các link tải là link cố định (STATIC_LINKS).
 */

const ASSET_DIR = "/assets/images/home/announcement";
/** Icon app hiển thị trước khi API config trả về. */
const FALLBACK_APP_ICON = "/assets/images/common/icon-game.png";
const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" } as const;

/** Nền chung của mọi nút: sáng và phóng nhẹ khi rê chuột (mobile không phóng). */
const LINK_CLASS =
  "relative z-2 block overflow-hidden transition-all duration-300 ease-[ease] hover:scale-105 hover:brightness-120 mb:hover:scale-100";

/** Vệt sáng chạy ngang nút cửa hàng (::after). */
const STORE_SHINE_CLASS =
  "after:pointer-events-none after:absolute after:top-0 after:left-0 after:h-full after:w-50 after:[transform:skew(-20deg)] " +
  "after:bg-[linear-gradient(120deg,rgba(255,255,216,0.64)_20%,rgba(255,255,0,0.42)_50%,rgb(255,255,203)_100%)] after:content-['']";

export function DownloadBlock() {
  const config = useSiteConfig();
  const appIcon = config?.siteLogoUrl ? toSafeUrl(config.siteLogoUrl) : FALLBACK_APP_ICON;

  return (
    <div
      data-block="download"
      className="flex h-240 w-full items-center justify-center px-320 mb:mx-auto mb:h-129 mb:w-694 mb:px-0"
    >
      {/* Nút Chơi ngay */}
      <a
        href={STATIC_LINKS.playNow}
        {...NEW_TAB}
        className={`${LINK_CLASS} -mt-15 w-350 after:pointer-events-none after:absolute after:top-56 after:left-[7%] after:h-[63%] after:w-80 after:animate-shine-short after:bg-[linear-gradient(120deg,rgba(255,255,216,0.64)_20%,rgb(255,255,203)_100%)] after:content-[''] mb:w-193 mb:after:top-31 mb:after:w-40`}
      >
        <img
          src={`${ASSET_DIR}/btn-play-now.png`}
          alt="Download PC"
          className="block h-auto w-full"
        />
      </a>

      {/* Khung tải game */}
      <div
        style={{ backgroundImage: `url(${ASSET_DIR}/bg-download-box.png)` }}
        className="flex h-228 w-882 items-center justify-between bg-size-[100%_100%] bg-center bg-no-repeat px-27 py-24 mb:h-136 mb:w-499 mb:px-15 mb:pt-[0.625vw] mb:pb-5"
      >
        <div className="w-169 mb:w-100">
          <img {...apiImageAttrs("hub:config", Boolean(config?.siteLogoUrl))} src={appIcon} alt="icon app" className="block h-auto w-full" />
        </div>

        <div>
          <a
            href={STATIC_LINKS.downloadIos}
            {...NEW_TAB}
            className={`${LINK_CLASS} ${STORE_SHINE_CLASS} mb-10 w-364 after:animate-shine-reverse mb:mb-8 mb:w-203`}
          >
            <img
              src={`${ASSET_DIR}/btn-appstore.png`}
              alt="Download iOS"
              className="block h-auto w-full"
            />
          </a>
          <a
            href={STATIC_LINKS.downloadAndroid}
            {...NEW_TAB}
            className={`${LINK_CLASS} ${STORE_SHINE_CLASS} w-364 after:animate-shine mb:w-203`}
          >
            <img
              src={`${ASSET_DIR}/btn-googleplay.png`}
              alt="Download Android"
              className="block h-auto w-full"
            />
          </a>
        </div>

        {/* Nút tải APK: nền ảnh + icon + 2 dòng chữ */}
        <a
          href={STATIC_LINKS.downloadApk}
          {...NEW_TAB}
          style={{ backgroundImage: `url(${ASSET_DIR}/bg-btn-apk.png)` }}
          className="fs-28 relative z-1 -ml-15 flex h-164 w-281 animate-logo-text-glow items-center justify-center gap-20 overflow-hidden bg-cover bg-no-repeat text-white transition-all duration-300 ease-[ease] hover:scale-105 hover:brightness-120 mb:fs-15 mb:-ml-10 mb:h-91 mb:w-156 mb:animate-none mb:gap-10 mb:hover:scale-100"
        >
          <img
            src={`${ASSET_DIR}/icon-apk.png`}
            alt="Download Apk"
            className="inline h-auto w-73 animate-logo-text-skew align-baseline mb:w-42"
          />
          <span className="block text-center">
            <span className="block">Tải file</span>
            <span className="fs-31 block font-bold mb:fs-17">APK</span>
          </span>
        </a>
      </div>
    </div>
  );
}
