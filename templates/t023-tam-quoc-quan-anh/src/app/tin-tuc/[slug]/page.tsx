import { Suspense } from "react";

import { NewsDetailPageClient } from "@/components/pages/NewsDetailPageClient";

/**
 * PAGE: CHI TIẾT TIN — route "/tin-tuc/{slug}" (bản gốc: `page/Detail.tsx`).
 * Gồm NewsBannerSection + NewsDetailSection (nội dung bài viết + "Tin khác").
 * Chỉ dùng slug; thiếu slug thì ID nằm ở vị trí slug (xem `buildNewsDetailPath`).
 *
 * Tham số route chỉ biết khi có request nên phần đọc `params` phải nằm trong <Suspense>.
 */
export default function NewsDetailPage({ params }: PageProps<"/tin-tuc/[slug]">) {
  return (
    <Suspense fallback={null}>
      <NewsDetailPageClient params={params} />
    </Suspense>
  );
}
