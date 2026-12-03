"use client";

import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsListSection } from "@/components/sections/news/NewsListSection";
import { SECTION_IDS } from "@/content/sections";

/**
 * PAGE CLIENT: DANH SÁCH TIN — route "/tin-tuc" và "/tin-tuc/danh-muc/{slug}"
 * (bản gốc: `page/Tintuc.tsx`). Chuyên mục đang chọn do NewsListSection đọc từ URL.
 */
export function NewsListPageClient() {
  return (
    <NewsPageFrame
      page="news-list"
      contentSectionId={SECTION_IDS.newsList}
      renderContent={(props) => <NewsListSection {...props} />}
    />
  );
}
