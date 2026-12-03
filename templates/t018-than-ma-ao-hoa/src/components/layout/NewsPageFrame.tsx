import type { ReactNode } from "react";

import { NewsBannerSection } from "@/components/sections/news/NewsBannerSection";

/**
 * LAYOUT/NewsPageFrame — khung chung của trang danh sách tin và chi tiết tin
 * (bản gốc: phần giống nhau của `tin-tuc/[slug]/page.tsx` và `detail-post/[slug]/page.tsx`):
 *   banner đầu trang (NewsBannerSection) + nội dung trang.
 * Header, footer, ScaleLayout do RootLayout bọc sẵn.
 */
interface NewsPageFrameProps {
  /** Giá trị `data-page` của trang. */
  page: "news-list" | "news-detail";
  children: ReactNode;
}

export function NewsPageFrame({ page, children }: NewsPageFrameProps) {
  return (
    <div data-page={page}>
      <NewsBannerSection />
      {children}
    </div>
  );
}
