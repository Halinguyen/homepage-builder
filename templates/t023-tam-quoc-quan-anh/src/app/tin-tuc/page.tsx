import { Suspense } from "react";

import { NewsListPageClient } from "@/components/pages/NewsListPageClient";

/**
 * PAGE: DANH SÁCH TIN — route "/tin-tuc" (chuyên mục đầu tiên) (bản gốc: `page/Tintuc.tsx`).
 * Gồm NewsBannerSection + NewsListSection (tab chuyên mục, 4 tin mỗi trang, phân trang `?page=N`).
 * Route theo chuyên mục: `/tin-tuc/danh-muc/{slug}` (xem danh-muc/[category]/page.tsx).
 *
 * NewsListSection đọc URL (usePathname, useSearchParams) nên phải nằm trong <Suspense>.
 */
export default function NewsListPage() {
  return (
    <Suspense fallback={null}>
      <NewsListPageClient />
    </Suspense>
  );
}
