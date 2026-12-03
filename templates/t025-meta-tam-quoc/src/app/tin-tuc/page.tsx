import { Suspense } from "react";

import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsListSection } from "@/components/sections/news/NewsListSection";

/**
 * PAGE: DANH SÁCH TIN — route "/tin-tuc" (chuyên mục đầu tiên)
 * (bản gốc: `Views/Home/News.cshtml`, route "/Home/News").
 * Route theo chuyên mục: "/tin-tuc/danh-muc/{slug}" (xem danh-muc/[category]/page.tsx).
 */
export default function NewsListPage() {
  return (
    <NewsPageFrame page="news-list" title="Tin tức - Sự kiện">
      {/* NewsListSection đọc pathname (chuyên mục) nên cần Suspense để prerender */}
      <Suspense fallback={null}>
        <NewsListSection />
      </Suspense>
    </NewsPageFrame>
  );
}
