import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsListSection } from "@/components/sections/news/NewsListSection";

/**
 * PAGE: DANH SÁCH TIN THEO CHUYÊN MỤC — route "/tin-tuc/danh-muc/{slug-chuyên-mục}", tham số ?page=N
 * (bản gốc: `Views/News/Index.cshtml`, route "danh-muc/{tab?}" trong Program.cs).
 * Slug chuyên mục được NewsListSection đọc từ pathname để chọn đúng tab.
 */
export default function NewsCategoryPage() {
  return (
    <NewsPageFrame page="news-list" fallbackTitle="Tin tức - Sự kiện">
      <NewsListSection />
    </NewsPageFrame>
  );
}
