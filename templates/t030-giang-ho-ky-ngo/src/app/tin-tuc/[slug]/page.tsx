import type { Metadata } from "next";

import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsDetailSection } from "@/components/sections/news/NewsDetailSection";
import { PAGE_META } from "@/config/site.config";

/**
 * PAGE: CHI TIẾT TIN — route "/tin-tuc/{slug}"
 * (bản gốc: `Pages/NewsDetail.cshtml`, route `@page "{slug}/{id?}"`).
 * Chỉ dùng slug; thiếu slug thì ID nằm ở vị trí slug (xem `buildNewsDetailPath`).
 * Title trình duyệt được đổi theo bài viết sau khi nạp xong (NewsDetailSection).
 */
export const metadata: Metadata = {
  title: PAGE_META.newsDetail.title,
  description: PAGE_META.newsDetail.description,
  keywords: PAGE_META.newsDetail.keywords,
  openGraph: { type: "article" },
};

export default function NewsDetailPage({ params }: PageProps<"/tin-tuc/[slug]">) {
  return (
    <NewsPageFrame
      page="news-detail"
      hiddenHeading={PAGE_META.newsDetail.hiddenHeading}
      fallbackTitle="Tin tức"
    >
      <NewsDetailSection params={params} />
    </NewsPageFrame>
  );
}
