import type { Metadata } from "next";

import { GoogleTagManager } from "@/components/layout/GoogleTagManager";
import { PAGE_META, SITE, SITE_URL } from "@/config/site.config";
import { NewsProvider } from "@/providers/NewsProvider";
import { SiteConfigProvider } from "@/providers/SiteConfigProvider";

import "./globals.css";
// Style của thư viện slider Swiper (thứ tự import giữ như bản gốc: sau CSS của site).
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import "swiper/css/effect-cards";

/**
 * ROOT LAYOUT — khung HTML chung của mọi trang (bản gốc: `index.html` + `main.tsx`).
 *
 * - Thẻ meta / Open Graph / favicon.
 * - Nhúng Google Tag Manager nếu có cấu hình.
 * - SiteConfigProvider: link động từ API config (thay Redux `siteConfig`).
 * - NewsProvider: chuyên mục, slide và tab tin đang chọn (thay Redux `storeApp`).
 *
 * Font chữ khai báo bằng @font-face trong globals.css.
 * Header, menu nổi, khung co giãn... do từng trang tự ghép (src/components/pages).
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: PAGE_META.title,
  description: PAGE_META.description,
  manifest: "/favicon/site.webmanifest",
  icons: {
    icon: [{ url: "/favicon/favicon.ico?v=4", sizes: "any" }],
    shortcut: "/favicon/apple-touch-icon.png",
    apple: "/favicon/apple-touch-icon.png?v=4",
  },
  openGraph: {
    title: PAGE_META.title,
    description: PAGE_META.ogDescription,
    images: [{ url: SITE.shareImage, width: 800, height: 450, type: "image/jpeg" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi">
      <body>
        <GoogleTagManager />
        <SiteConfigProvider>
          <NewsProvider>
            <main id="root">{children}</main>
          </NewsProvider>
        </SiteConfigProvider>
      </body>
    </html>
  );
}
