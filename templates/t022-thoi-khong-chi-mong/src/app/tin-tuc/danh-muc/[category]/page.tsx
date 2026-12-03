import type { Metadata } from "next";
import { Suspense } from "react";

import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsListSection } from "@/components/sections/news/NewsListSection";
import { PAGE_META } from "@/config/site.config";

/**
 * PAGE: DANH SÁCH TIN THEO CHUYÊN MỤC — route "/tin-tuc/danh-muc/{slug-chuyên-mục}"
 * (bản gốc: `Views/Home/News.cshtml` với tab chọn bằng hash "/Home/News#{slug}").
 * Slug chuyên mục được NewsListSection đọc từ pathname để chọn đúng tab.
 */
export const metadata: Metadata = {
  title: PAGE_META.news.title,
};

export default function NewsCategoryPage() {
  return (
    <NewsPageFrame page="news-list">
      {/* NewsListSection đọc pathname (chuyên mục) nên cần Suspense để prerender */}
      <Suspense fallback={null}>
        <NewsListSection />
      </Suspense>
    </NewsPageFrame>
  );
}
