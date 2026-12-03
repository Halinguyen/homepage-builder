import { Suspense } from "react";

import { NewsListPageClient } from "@/components/pages/NewsListPageClient";

/**
 * PAGE: DANH SÁCH TIN THEO CHUYÊN MỤC — route "/tin-tuc/danh-muc/{slug-chuyên-mục}"
 * (bản gốc: `page/Tintuc.tsx`). Cùng giao diện với /tin-tuc; slug chuyên mục được
 * NewsListSection đọc từ pathname để chọn đúng tab. Bấm tab đổi URL bằng history.pushState.
 */
export default function NewsCategoryPage() {
  return (
    <Suspense fallback={null}>
      <NewsListPageClient />
    </Suspense>
  );
}
