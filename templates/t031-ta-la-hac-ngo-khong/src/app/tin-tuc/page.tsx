import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsListSection } from "@/components/sections/news/NewsListSection";

/**
 * PAGE: DANH SÁCH TIN — route "/tin-tuc" (chuyên mục đầu tiên), tham số ?page=N
 * (bản gốc: `Views/News/Index.cshtml`, route "danh-muc/{tab?}" trong Program.cs).
 * Route theo chuyên mục: `/tin-tuc/danh-muc/{slug}` (xem danh-muc/[category]/page.tsx).
 */
export default function NewsListPage() {
  return (
    <NewsPageFrame page="news-list" fallbackTitle="Tin tức - Sự kiện">
      <NewsListSection />
    </NewsPageFrame>
  );
}
