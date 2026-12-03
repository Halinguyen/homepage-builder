import type { ReactNode } from "react";

import { NewsBannerSection } from "@/components/sections/news/NewsBannerSection";
import { NEWS_LIST_PATH } from "@/lib/urls";

import { MobileNavigation } from "./MobileNavigation";
import { ScaleLayout } from "./ScaleLayout";
import { SiteFooter } from "./SiteFooter";

/**
 * LAYOUT/NewsPageFrame — khung chung của trang danh sách tin và chi tiết tin
 * (bản gốc: phần giống nhau của `page/Tintuc.tsx` và `tintuc/Detail.tsx`):
 *   header mobile + ScaleLayout [ news-banner + (nội dung trang) + footer ].
 * Hai trang này không có side menu.
 */
interface NewsPageFrameProps {
  /** Giá trị `data-page` của trang. */
  page: "news-list" | "news-detail";
  children: ReactNode;
}

export function NewsPageFrame({ page, children }: NewsPageFrameProps) {
  return (
    <div data-page={page}>
      <MobileNavigation currentPath={NEWS_LIST_PATH} />
      <ScaleLayout>
        <NewsBannerSection />
        {children}
        <SiteFooter />
      </ScaleLayout>
    </div>
  );
}
