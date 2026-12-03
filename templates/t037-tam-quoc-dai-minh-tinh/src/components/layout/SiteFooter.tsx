import Script from "next/script";

import { VPLAY_FOOTER } from "@/config/site.config";

/**
 * LAYOUT/SiteFooter — footer dùng chung của Vplay, nằm cuối ScaleLayout.
 * Bản gốc: `layout/FooterWrapper.tsx` + `layout/Footer.tsx`.
 *
 * Footer KHÔNG nằm trong project: script loader của Vplay (CDN) tự tìm thẻ
 * `<div data-vplay-widget="footer">` và render nội dung (logo, giấy phép...) vào đó.
 * Tắt bằng NEXT_PUBLIC_VPLAY_FOOTER_ENABLED=false khi cần chạy hoàn toàn offline.
 */
export function SiteFooter() {
  if (!VPLAY_FOOTER.enabled) return null;

  return (
    <div data-block="site-footer" className="w-full bg-white">
      <div
        data-vplay-widget="footer"
        data-license-number={VPLAY_FOOTER.licenseNumber}
        data-license-link={VPLAY_FOOTER.licenseLink}
        data-platform={VPLAY_FOOTER.platform}
        suppressHydrationWarning
      />
      <Script src={VPLAY_FOOTER.loaderSrc} strategy="afterInteractive" />
    </div>
  );
}
