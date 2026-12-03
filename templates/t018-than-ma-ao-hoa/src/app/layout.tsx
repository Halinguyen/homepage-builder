import type { Metadata } from "next";
import { Roboto } from "next/font/google";

import { GoogleTagManager } from "@/components/layout/GoogleTagManager";
import { KeyboardSectionPager } from "@/components/layout/KeyboardSectionPager";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { ScaleLayout } from "@/components/layout/ScaleLayout";
import { SideMenu } from "@/components/layout/SideMenu";
import { HomeFooter, PageFooter } from "@/components/layout/SiteFooter";
import { TopNav } from "@/components/layout/TopNav";
import { PAGE_META, SITE, SITE_URL } from "@/config/site.config";
import { LAYOUT_IDS } from "@/lib/scroll";
import { SiteConfigProvider } from "@/providers/SiteConfigProvider";

import "swiper/css";
import "./globals.css";

/**
 * ROOT LAYOUT — khung chung của mọi trang (bản gốc: `src/app/layout.tsx`).
 *
 * Cây giao diện (trên xuống):
 *   header-frame (dính trên cùng, không bị scale)
 *     TopNav                   thanh menu ngang trắng
 *     MobileNavigation         header mobile + menu trượt
 *   ScaleLayout                khung cuộn + sân khấu được scale
 *     #container-page          các section của trang ({children}) + HomeFooter
 *     PageFooter               footer của trang con / mobile
 *   SideMenu                   menu nổi bên phải (desktop, không bị scale)
 *   KeyboardSectionPager       chuyển section bằng phím mũi tên
 */

const roboto = Roboto({
  subsets: ["latin", "vietnamese"],
  weight: ["100", "300", "400", "500", "700", "900"],
  variable: "--font-roboto",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: PAGE_META.title,
  description: PAGE_META.description,
  icons: {
    icon: ["/favicon.ico?v=4"],
    apple: ["/favicon.png?v=4"],
    shortcut: ["/favicon.png"],
  },
  alternates: { canonical: "/" },
  openGraph: {
    title: PAGE_META.shareTitle,
    description: PAGE_META.description,
    images: [{ url: SITE.shareImage, type: "image/png", width: 800, height: 450 }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={roboto.variable}>
      <body className={roboto.className}>
        <GoogleTagManager />
        <SiteConfigProvider>
          <div
            data-element="header-frame"
            className="sticky top-0 left-0 right-0 pc:h-40 w-full z-30 text-black pc:bg-white"
          >
            <TopNav />
            <MobileNavigation />
          </div>
          <ScaleLayout>
            <div id={LAYOUT_IDS.containerPage} className="container-page">
              {children}
              <HomeFooter />
            </div>
            <PageFooter />
          </ScaleLayout>
          <SideMenu />
          <KeyboardSectionPager />
        </SiteConfigProvider>
      </body>
    </html>
  );
}
