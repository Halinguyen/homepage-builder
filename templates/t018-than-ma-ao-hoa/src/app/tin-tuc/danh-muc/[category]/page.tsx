import { Suspense } from "react";

import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsListSection } from "@/components/sections/news/NewsListSection";

/**
 * PAGE: DANH SÁCH TIN THEO CHUYÊN MỤC — route "/tin-tuc/danh-muc/{slug-chuyên-mục}"
 * (bản gốc: `src/app/tin-tuc/[slug]/page.tsx` + `tin-tuc/layout.tsx`).
 * Cùng giao diện với /tin-tuc, khác ở chuyên mục được chọn; phân trang `?page=N`.
 * Slug chuyên mục được đọc trong NewsListSection bằng useParams().
 */
export default function NewsCategoryPage() {
  return (
    <NewsPageFrame page="news-list">
      <Suspense fallback={null}>
        <NewsListSection />
      </Suspense>
    </NewsPageFrame>
  );
}
