import type { Metadata } from "next";

import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsListSection } from "@/components/sections/news/NewsListSection";
import { PAGE_META } from "@/config/site.config";

/**
 * PAGE: DANH SÁCH TIN — route "/tin-tuc" (chuyên mục đầu tiên)
 * (bản gốc: `Pages/News.cshtml`, route `@page "{slug?}"`).
 * Route theo chuyên mục: `/tin-tuc/danh-muc/{slug}` (xem danh-muc/[category]/page.tsx).
 * Bấm tab chuyên mục đổi URL bằng history.pushState nên không tải lại trang.
 */
export const metadata: Metadata = {
  title: PAGE_META.newsList.title,
  description: PAGE_META.newsList.description,
  keywords: PAGE_META.newsList.keywords,
};

export default function NewsListPage() {
  return (
    <NewsPageFrame
      page="news-list"
      hiddenHeading={PAGE_META.newsList.hiddenHeading}
      fallbackTitle="Tin tức - Sự kiện"
    >
      <NewsListSection />
    </NewsPageFrame>
  );
}
