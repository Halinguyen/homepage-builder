import { NewsPageFrame } from "@/components/layout/NewsPageFrame";
import { NewsDetailSection } from "@/components/sections/news/NewsDetailSection";

/**
 * PAGE: CHI TIẾT TIN — route "/tin-tuc/{slug-bài}"
 * (bản gốc: `src/app/detail-post/[slug]/page.tsx` + `detail-post/layout.tsx`).
 * Slug được đọc trong NewsDetailSection bằng useParams().
 */
export default function NewsDetailPage() {
  return (
    <NewsPageFrame page="news-detail">
      <NewsDetailSection />
    </NewsPageFrame>
  );
}
