import type { Metadata, Viewport } from "next";
import { Roboto } from "next/font/google";

import { GoogleTagManager } from "@/components/layout/GoogleTagManager";
import { PAGE_META, SITE, SITE_URL } from "@/config/site.config";
import { SiteConfigProvider } from "@/providers/SiteConfigProvider";

import "./globals.css";

/**
 * ROOT LAYOUT — khung HTML chung của mọi trang (bản gốc: `Views/Shared/_Layout.cshtml`).
 *
 * - Nạp font Roboto (400/500/700) và gắn vào biến CSS `--font-roboto`.
 * - Nhúng Google Tag Manager nếu có cấu hình.
 * - Bọc toàn site trong SiteConfigProvider để mọi component đọc được link từ API config.
 *
 * Giống bản gốc, mọi trang dùng chung một title là tên game.
 * Các khối dùng chung (header mobile, banner, side menu, footer) nằm trong
 * `src/components/layout/NewsPageFrame.tsx` (trang tin) và `src/app/page.tsx` (trang chủ).
 */

const roboto = Roboto({
  weight: ["400", "500", "700"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: PAGE_META.title,
  description: PAGE_META.description,
  icons: {
    icon: [{ url: "/favicon.ico" }, { url: "/favicon.png", type: "image/png" }],
  },
  referrer: "no-referrer-when-downgrade",
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: PAGE_META.title,
    description: PAGE_META.description,
    images: [SITE.shareImage],
    locale: "vi_VN",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_META.title,
    description: PAGE_META.description,
    images: [SITE.shareImage],
  },
};

/** Khoá zoom như bản gốc (layout co giãn theo vw nên không cần zoom tay). */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#1a1a2e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={roboto.variable}>
      <body>
        <GoogleTagManager />
        <SiteConfigProvider>{children}</SiteConfigProvider>
      </body>
    </html>
  );
}