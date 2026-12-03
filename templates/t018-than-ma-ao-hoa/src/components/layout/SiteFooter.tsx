"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useSyncExternalStore } from "react";

import { VPLAY_FOOTER } from "@/config/site.config";
import { type DeviceOs, getDeviceOs } from "@/lib/device";
import { LAYOUT_IDS } from "@/lib/scroll";
import { HOME_PATH, isNewsDetailPath } from "@/lib/urls";

/**
 * LAYOUT/SiteFooter — footer dùng chung của Vplay
 * (bản gốc: `layout/FooterHome.tsx` + `layout/Footer.tsx`).
 *
 * Footer KHÔNG nằm trong project: script loader của Vplay (CDN) tự tìm các thẻ
 * `<div data-vplay-widget="footer">` và render nội dung vào đó.
 * Tắt bằng NEXT_PUBLIC_VPLAY_FOOTER_ENABLED=false khi cần chạy hoàn toàn offline.
 *
 * Block: site-footer (cả hai vị trí dưới đây dùng chung tên block).
 * Bản gốc đặt HAI vị trí footer và hiện đúng một cái tuỳ trang:
 *   - HomeFooter : cuối vùng section, chỉ hiện ở trang chủ
 *                  (trên desktop nó là "trang" cuối của chế độ cuộn theo trang)
 *   - PageFooter : sau vùng section, hiện ở trang con; ở trang chủ chỉ hiện trên mobile.
 *                  Trên mobile không phải iOS (trừ trang chi tiết tin) có thêm class
 *                  `bottom` để chừa chỗ cho thanh điều hướng của trình duyệt.
 */

/** Thẻ đích để widget Vplay render vào. */
function FooterWidget() {
  return (
    <div
      data-vplay-widget="footer"
      data-license-number={VPLAY_FOOTER.licenseNumber}
      data-license-link={VPLAY_FOOTER.licenseLink}
      data-platform={VPLAY_FOOTER.platform}
      suppressHydrationWarning
    />
  );
}

const subscribeNever = () => () => {};

/** Thiết bị theo user agent; coi là "PC" khi render phía server. */
function useDeviceOs(): DeviceOs {
  return useSyncExternalStore<DeviceOs>(subscribeNever, getDeviceOs, () => "PC");
}

export function HomeFooter() {
  const pathname = usePathname();
  if (!VPLAY_FOOTER.enabled) return null;

  const isHome = pathname === HOME_PATH;
  return (
    <section
      id={LAYOUT_IDS.homeFooter}
      data-block="site-footer"
      className={isHome ? "block pc:mb-0 mb-150" : "hidden"}
    >
      <FooterWidget />
    </section>
  );
}

export function PageFooter() {
  const pathname = usePathname();
  const device = useDeviceOs();
  if (!VPLAY_FOOTER.enabled) return null;

  const isMobileSystem = device !== "PC";
  const isHiddenOnHomeDesktop = pathname === HOME_PATH && !isMobileSystem;
  const needsBottomSpace =
    isMobileSystem && device !== "IOS" && !isNewsDetailPath(pathname);
  return (
    <>
      <section
        id={LAYOUT_IDS.siteFooter}
        data-block="site-footer"
        className={`${isHiddenOnHomeDesktop ? "hidden" : "block"} ${needsBottomSpace ? "bottom" : ""}`}
      >
        <FooterWidget />
      </section>
      <Script src={VPLAY_FOOTER.loaderSrc} strategy="afterInteractive" />
    </>
  );
}