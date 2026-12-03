import type { Metadata } from "next";
import { League_Gothic, Roboto } from "next/font/google";

import { GoogleTagManager } from "@/components/layout/GoogleTagManager";
import { PAGE_META, SITE, SITE_URL } from "@/config/site.config";
import { SiteConfigProvider } from "@/providers/SiteConfigProvider";

import "./globals.css";

/**
 * ROOT LAYOUT — khung HTML chung của mọi trang (bản gốc: phần <head> của các file .cshtml).
 *
 * - Nạp font Roboto (400/500/700) -> biến CSS `--font-roboto` (chỉ để next/font gắn font; CSS gọi thẳng tên font, xem globals.css),
 *   và League Gothic -> `--font-league-gothic` (font chữ đậm hẹp của mô tả tướng, BXH, tiêu đề tin).
 * - Nhúng Google Tag Manager nếu có cấu hình.
 * - Bọc toàn site trong SiteConfigProvider để mọi component đọc được link từ API config.
 *
 * Header mobile, footer, menu nổi... do từng trang tự ghép (xem src/app/page.tsx).
 */

const roboto = Roboto({
  weight: ["400", "500", "700"],
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-roboto",
  display: "swap",
});

const leagueGothic = League_Gothic({
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-league-gothic",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: PAGE_META.title,
  description: PAGE_META.description,
  icons: { icon: "/favicon.png" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: PAGE_META.title,
    description: PAGE_META.description,
    images: [{ url: SITE.shareImage, width: 800, height: 450 }],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_META.title,
    images: [SITE.shareImage],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${roboto.variable} ${leagueGothic.variable}`}>
      <body>
        <GoogleTagManager />
        <SiteConfigProvider>{children}</SiteConfigProvider>
      </body>
    </html>
  );
}
