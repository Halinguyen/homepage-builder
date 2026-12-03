import type { Metadata } from "next";
import { Suspense } from "react";

import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsListSection } from "@/components/sections/news/NewsListSection";
import { PAGE_META } from "@/config/site.config";

/**
 * PAGE: DANH SÁCH TIN — route "/tin-tuc" (chuyên mục đầu tiên)
 * (bản gốc: `Views/Home/News.cshtml`, URL gốc "/Home/News").
 * Route theo chuyên mục: "/tin-tuc/danh-muc/{slug}" (xem danh-muc/[category]/page.tsx).
 */
export const metadata: Metadata = {
  title: PAGE_META.news.title,
};

export default function NewsListPage() {
  return (
    <NewsPageFrame page="news-list">
      {/* NewsListSection đọc pathname (chuyên mục) nên cần Suspense để prerender */}
      <Suspense fallback={null}>
        <NewsListSection />
      </Suspense>
    </NewsPageFrame>
  );
}
