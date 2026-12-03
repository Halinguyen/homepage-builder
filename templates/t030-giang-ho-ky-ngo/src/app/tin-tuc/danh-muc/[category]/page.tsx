import type { Metadata } from "next";

import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsListSection } from "@/components/sections/news/NewsListSection";
import { PAGE_META } from "@/config/site.config";

/**
 * PAGE: DANH SÁCH TIN THEO CHUYÊN MỤC — route "/tin-tuc/danh-muc/{slug-chuyên-mục}"
 * (bản gốc: `Pages/News.cshtml`, route `@page "{slug?}"`).
 * Slug chuyên mục được NewsListSection đọc từ pathname để chọn đúng tab.
 */
export const metadata: Metadata = {
  title: PAGE_META.newsList.title,
  description: PAGE_META.newsList.description,
  keywords: PAGE_META.newsList.keywords,
};

export default function NewsCategoryPage() {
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
