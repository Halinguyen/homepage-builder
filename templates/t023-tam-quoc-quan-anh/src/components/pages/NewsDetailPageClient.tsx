"use client";

import { use } from "react";

import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsDetailSection } from "@/components/sections/news/NewsDetailSection";
import { SECTION_IDS } from "@/content/sections";

/**
 * PAGE CLIENT: CHI TIẾT TIN — route "/tin-tuc/{slug}" (bản gốc: `page/Detail.tsx`).
 * Đọc slug từ tham số route rồi chuyển cho NewsDetailSection.
 */
export function NewsDetailPageClient({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  return (
    <NewsPageFrame
      page="news-detail"
      contentSectionId={SECTION_IDS.newsDetail}
      // key theo slug: sang bài khác thì dựng lại section (cuộn lại về nội dung).
      renderContent={(props) => <NewsDetailSection key={slug} slug={slug} {...props} />}
    />
  );
}
