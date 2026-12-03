import Script from "next/script";

import { VPLAY_FOOTER } from "@/config/site.config";

import { FooterNav } from "./FooterNav";

/**
 * LAYOUT/SiteFooter — chân trang (bản gốc: thẻ `<footer>`).
 *
 * Block:
 *   - footer-nav : thanh điều hướng đỏ, CHỈ desktop (FooterNav)
 *   - site-footer: footer dùng chung của Vplay. Phần này KHÔNG nằm trong project:
 *     script loader của Vplay (CDN) tự tìm thẻ `<div data-vplay-widget="footer">`
 *     và render nội dung (logo, giấy phép...) vào đó.
 *     Tắt bằng NEXT_PUBLIC_VPLAY_FOOTER_ENABLED=false khi cần chạy hoàn toàn offline.
 */
export function SiteFooter() {
  return (
    <footer className="relative z-2 font-sans mb:text-white">
      <FooterNav />

      {/* ===== Block: site-footer (widget ngoài) ===== */}
      {VPLAY_FOOTER.enabled && (
        <>
          <div
            data-block="site-footer"
            data-vplay-widget="footer"
            data-locale={VPLAY_FOOTER.locale}
            data-license-number={VPLAY_FOOTER.licenseNumber}
            data-license-link={VPLAY_FOOTER.licenseLink}
            data-platform={VPLAY_FOOTER.platform}
            suppressHydrationWarning
          />
          <Script src={VPLAY_FOOTER.loaderSrc} strategy="afterInteractive" />
        </>
      )}
    </footer>
  );
}
