import { Suspense } from "react";

import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsListSection } from "@/components/sections/news/NewsListSection";

/**
 * PAGE: DANH SÁCH TIN — route "/tin-tuc" (bản gốc: `src/app/tin-tuc/[slug]/page.tsx`).
 * Hiện chuyên mục đầu tiên; chuyên mục khác ở /tin-tuc/danh-muc/{slug}, phân trang `?page=N`.
 *
 * NewsListSection đọc query `?page` nên được bọc <Suspense>.
 */
export default function NewsListPage() {
  return (
    <NewsPageFrame page="news-list">
      <Suspense fallback={null}>
        <NewsListSection />
      </Suspense>
    </NewsPageFrame>
  );
}
