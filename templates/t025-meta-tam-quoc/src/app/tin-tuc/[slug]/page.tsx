import { Suspense } from "react";

import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsDetailSection } from "@/components/sections/news/NewsDetailSection";

/**
 * PAGE: CHI TIẾT TIN — route "/tin-tuc/{slug}"
 * (bản gốc: `Views/Home/NewsDetail.cshtml`, route "tin-tuc/{slug}").
 *
 * NewsDetailSection đọc tham số URL nên được bọc <Suspense>; trong lúc chờ
 * hiện dòng "Đang tải bài viết...".
 */
export default function NewsDetailPage({ params }: PageProps<"/tin-tuc/[slug]">) {
  return (
    <NewsPageFrame page="news-detail" title="Tin tức">
      <Suspense
        fallback={
          <div className="p-[40px] text-center">
            <p>Đang tải bài viết...</p>
          </div>
        }
      >
        <NewsDetailSection params={params} />
      </Suspense>
    </NewsPageFrame>
  );
}
