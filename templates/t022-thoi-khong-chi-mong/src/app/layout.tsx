import type { Metadata } from "next";
import { Roboto } from "next/font/google";

import { GoogleTagManager } from "@/components/layout/GoogleTagManager";
import { PAGE_META, SITE, SITE_URL } from "@/config/site.config";
import { SiteConfigProvider } from "@/providers/SiteConfigProvider";

import "./globals.css";

/**
 * ROOT LAYOUT — khung HTML chung của mọi trang (bản gốc: phần <head> của `_HomeLayout.cshtml`).
 *
 * - Nạp font Roboto và gắn vào biến CSS `--font-roboto`.
 * - Nhúng Google Tag Manager nếu có cấu hình.
 * - Bọc toàn site trong SiteConfigProvider để mọi component đọc được link từ API config.
 *
 * Header mobile, menu phải, nút nổi, footer... do từng trang tự ghép qua
 * `src/app/page.tsx` (trang chủ) và `layout/NewsPageFrame.tsx` (trang tin).
 */

const roboto = Roboto({
  // Bản gốc nạp Roboto biến thiên 100..900 (chữ đậm lồng trong tiêu đề dùng weight 900), nên không giới hạn weight.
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
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: PAGE_META.home.title,
    description: PAGE_META.home.description,
    images: [{ url: SITE.shareImage, width: 800, height: 450 }],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_META.home.title,
    images: [SITE.shareImage],
  },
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
