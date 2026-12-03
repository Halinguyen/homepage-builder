import type { Metadata } from "next";
import { Suspense } from "react";

import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsContentShell } from "@/components/sections/news/NewsContentShell";
import { NewsDetailSection } from "@/components/sections/news/NewsDetailSection";
import { PAGE_META } from "@/config/site.config";

/**
 * PAGE: CHI TIẾT TIN — route "/tin-tuc/{slug}" (bản gốc: `Views/Home/NewsDetail.cshtml`).
 *
 * NewsDetailSection đọc tham số URL nên được bọc <Suspense>; trong lúc chờ
 * hiện khung tin với dòng "Đang tải bài viết...".
 */
export const metadata: Metadata = {
  title: PAGE_META.news.title,
};

export default function NewsDetailPage({ params }: PageProps<"/tin-tuc/[slug]">) {
  return (
    <NewsPageFrame page="news-detail">
      <Suspense
        fallback={
          <NewsContentShell name="news-detail" title="Tin tức - Sự kiện">
            <div className="p-[40px] text-center text-navy">
              <p>Đang tải bài viết...</p>
            </div>
          </NewsContentShell>
        }
      >
        <NewsDetailSection params={params} />
      </Suspense>
    </NewsPageFrame>
  );
}
