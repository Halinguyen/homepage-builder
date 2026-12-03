"use client";

import Link from "next/link";

import { ShineImage } from "@/components/ui/ShineImage";
import { SiteLink } from "@/components/ui/SiteLink";
import { SITE } from "@/config/site.config";
import { apiImageAttrs } from "@/lib/api-marker";
import { HOME_PATH, toSafeUrl } from "@/lib/urls";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * LAYOUT/SideMenu — bảng nổi cố định bên phải, CHỈ desktop (>= 769px), CHỈ trang chủ.
 * Bản gốc: `layout/FloatHome.tsx`.
 *
 * Nằm NGOÀI ScaleLayout: dựng bằng px thật rồi thu nhỏ theo từng mốc màn hình
 * bằng class `.side-menu-scale` (globals.css).
 *
 * Element (từ trên xuống): nút Nạp, nút App Store, nút Google Play, nút Server mới,
 * hàng 3 icon (Trang chủ / Fanpage / Group), khung QR.
 */

const ASSET_DIR = "/assets/images/layout/side-menu";

const WIDE_BUTTON_CLASS = "aspect-355/114 w-[355px] max-w-[unset] object-contain";
const STORE_BUTTON_CLASS = "aspect-270/87 w-full object-contain";
const ICON_CLASS = "aspect-square w-[50px] object-contain";

const FALLBACK_QRCODE = `${ASSET_DIR}/img-qrcode.webp`;

export function SideMenu() {
  const config = useSiteConfig();
  // Bản gốc đặt logo game (site_logo_url) vào khung QR; thiếu thì mới dùng ảnh QR mặc định.
  const qrImage = config?.siteLogoUrl
    ? toSafeUrl(config.siteLogoUrl)
    : FALLBACK_QRCODE;

  return (
    <aside
      data-block="side-menu"
      className="side-menu-scale fixed top-1/2 right-[1%] z-20 hidden -translate-y-1/2 pc:block"
    >
      <div className="relative right-4 w-max">
        {/* Khung nền quyết định kích thước bảng */}
        <img
          className="relative z-20 aspect-267/707 w-[267px] object-contain"
          src={`${ASSET_DIR}/bg-side-menu.webp`}
          alt=""
        />

        <div className="absolute top-[1%] left-[50%] z-20 flex h-full w-full -translate-x-1/2 flex-col items-center gap-y-12">
          <SiteLink
            linkKey="pagePaymentUrl"
            target="_blank"
            rel="noopener noreferrer"
            className="relative mt-8"
          >
            <ShineImage
              className={WIDE_BUTTON_CLASS}
              src={`${ASSET_DIR}/btn-payment.webp`}
              alt=""
            />
          </SiteLink>

          <SiteLink
            linkKey="downloadIosLink"
            hasComingSoonAlert
            target="_blank"
            rel="noopener noreferrer"
            className="relative right-px -mt-8"
          >
            <img className={STORE_BUTTON_CLASS} src={`${ASSET_DIR}/btn-appstore.webp`} alt="" />
          </SiteLink>

          <SiteLink
            linkKey="downloadAndroidLink"
            hasComingSoonAlert
            target="_blank"
            rel="noopener noreferrer"
            className="relative right-px"
          >
            <img
              className={STORE_BUTTON_CLASS}
              src={`${ASSET_DIR}/btn-googleplay.webp`}
              alt=""
            />
          </SiteLink>

          <a
            href={SITE.newServerHref}
            target="_blank"
            rel="noopener noreferrer"
            className="relative right-px my-[-15px]"
          >
            <img
              className={WIDE_BUTTON_CLASS}
              src={`${ASSET_DIR}/btn-new-server.png`}
              alt=""
            />
          </a>

          {/* Hàng icon */}
          <div className="mt-8 flex items-center justify-center gap-8">
            <Link href={HOME_PATH}>
              <img className={ICON_CLASS} src={`${ASSET_DIR}/icon-home.webp`} alt="" />
            </Link>
            <SiteLink linkKey="fbPageLink">
              <img className={ICON_CLASS} src={`${ASSET_DIR}/icon-fanpage.webp`} alt="" />
            </SiteLink>
            <SiteLink linkKey="fbGroupLink" target="_blank" rel="noopener noreferrer">
              <img className={ICON_CLASS} src={`${ASSET_DIR}/icon-community.webp`} alt="" />
            </SiteLink>
          </div>

          {/* Khung QR */}
          <div className="relative mt-12 aspect-square w-[65%]">
            <img
              className="absolute inset-0 h-full w-full object-contain"
              src={`${ASSET_DIR}/frame-qrcode.webp`}
              alt="QR code frame"
            />
            <img
              className="absolute top-1/2 left-1/2 aspect-square w-[90%] -translate-1/2 rounded-[10px] bg-white/80 object-cover"
              {...apiImageAttrs("hub:config", Boolean(config?.siteLogoUrl))}
              src={qrImage}
              alt="QR code"
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
