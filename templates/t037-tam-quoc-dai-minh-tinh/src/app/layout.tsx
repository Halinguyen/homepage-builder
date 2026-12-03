import type { Metadata } from "next";

import { GoogleTagManager } from "@/components/layout/GoogleTagManager";
import { PAGE_META, SITE, SITE_URL } from "@/config/site.config";
import { SiteConfigProvider } from "@/providers/SiteConfigProvider";

// CSS của thư viện Swiper (slider tin, slider tướng, slider tính năng).
import "swiper/css";
import "swiper/css/effect-coverflow";
import "./globals.css";

/**
 * ROOT LAYOUT — khung HTML chung của mọi trang (bản gốc: `index.html` + `homeApp.tsx`).
 *
 * - Khai báo thẻ meta / Open Graph dùng chung.
 * - Nhúng Google Tag Manager nếu có cấu hình.
 * - Bọc toàn site trong SiteConfigProvider để mọi component đọc được link từ API config
 *   (thay cho Redux store `siteConfig` của bản gốc).
 *
 * Header mobile, side menu, ScaleLayout, footer do từng trang tự ghép (xem src/app/page.tsx).
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: PAGE_META.title,
  description: PAGE_META.description,
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    title: PAGE_META.title,
    description: PAGE_META.description,
    images: [{ url: SITE.shareImage, width: 800, height: 450 }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi">
      <body>
        <GoogleTagManager />
        <SiteConfigProvider>{children}</SiteConfigProvider>
      </body>
    </html>
  );
}
