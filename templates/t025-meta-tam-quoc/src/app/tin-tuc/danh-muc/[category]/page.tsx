import { Suspense } from "react";

import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsListSection } from "@/components/sections/news/NewsListSection";

/**
 * PAGE: DANH SÁCH TIN THEO CHUYÊN MỤC — route "/tin-tuc/danh-muc/{slug-chuyên-mục}"
 * (bản gốc: `Views/Home/News.cshtml` với tab chọn bằng hash "/Home/News#{slug}").
 * Slug chuyên mục được NewsListSection đọc từ pathname để chọn đúng tab.
 */
export default function NewsCategoryPage() {
  return (
    <NewsPageFrame page="news-list" title="Tin tức - Sự kiện">
      {/* NewsListSection đọc pathname (chuyên mục) nên cần Suspense để prerender */}
      <Suspense fallback={null}>
        <NewsListSection />
      </Suspense>
    </NewsPageFrame>
  );
}
