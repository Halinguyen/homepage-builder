import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsDetailSection } from "@/components/sections/news/NewsDetailSection";

/**
 * PAGE: CHI TIẾT TIN — route "/tin-tuc/{slug}"
 * (bản gốc: `Views/News/Detail.cshtml`, route "tin-tuc/{slug}" trong Program.cs).
 */
export default function NewsDetailPage({ params }: PageProps<"/tin-tuc/[slug]">) {
  return (
    <NewsPageFrame page="news-detail" fallbackTitle="Tin tức">
      <NewsDetailSection params={params} />
    </NewsPageFrame>
  );
}
