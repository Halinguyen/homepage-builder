import type { Metadata, Viewport } from "next";
import { Roboto } from "next/font/google";

import { GoogleTagManager } from "@/components/layout/GoogleTagManager";
import { PAGE_META, SITE, SITE_URL } from "@/config/site.config";
import { SiteConfigProvider } from "@/providers/SiteConfigProvider";

import "./globals.css";

/**
 * ROOT LAYOUT — khung HTML chung của mọi trang (bản gốc: `Pages/Shared/_Head.cshtml`).
 *
 * - Nạp font Roboto (400/500/700) và gắn vào biến CSS `--font-roboto`.
 * - Nhúng Google Tag Manager nếu có cấu hình.
 * - Bọc toàn site trong SiteConfigProvider để mọi component đọc được link từ API config.
 *
 * Header mobile, footer, side menu... do từng trang tự ghép (xem src/app/page.tsx).
 */

const roboto = Roboto({
  weight: ["400", "500", "700"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: PAGE_META.home.title,
  description: PAGE_META.home.description,
  keywords: PAGE_META.home.keywords,
  icons: { icon: "/favicon.png" },
  referrer: "no-referrer-when-downgrade",
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: PAGE_META.home.title,
    description: PAGE_META.home.description,
    images: [SITE.shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_META.home.title,
    description: PAGE_META.home.description,
    images: [SITE.shareImage],
  },
};

/** Khoá zoom như bản gốc (layout co giãn theo vw nên không cần zoom tay). */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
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
