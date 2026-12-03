import { type ReactNode, Suspense } from "react";

import { NewsBannerSection } from "@/components/sections/news/NewsBannerSection";
import { NewsContentShell } from "@/components/sections/news/NewsContentShell";

import { MobileNavigation } from "./MobileNavigation";
import { SiteFooter } from "./SiteFooter";

/**
 * LAYOUT/NewsPageFrame — khung chung của trang danh sách tin và chi tiết tin:
 * header mobile + banner + (nội dung) + footer.
 *
 * `children` là section nội dung có đọc tham số URL, nên được bọc <Suspense>:
 * trong lúc chờ sẽ hiện khung giấy với dòng "Đang tải...".
 */
/** Trang tin đang dựng: ghi ra `data-page` và chọn tên section nội dung. */
export type NewsPage = "news-list" | "news-detail";

interface NewsPageFrameProps {
  page: NewsPage;
  /** Tiêu đề ẩn cho SEO (thẻ h1). */
  hiddenHeading: string;
  /** Tiêu đề khung giấy hiển thị trong lúc chờ. */
  fallbackTitle: string;
  children: ReactNode;
}

export function NewsPageFrame({
  page,
  hiddenHeading,
  fallbackTitle,
  children,
}: NewsPageFrameProps) {
  return (
    <div data-page={page}>
      <h1 className="sr-only">{hiddenHeading}</h1>
      <MobileNavigation />
      <main>
        <NewsBannerSection />
        <Suspense
          fallback={
            <NewsContentShell name={page} title={fallbackTitle}>
              <div className="p-[40px] text-center">
                <p>Đang tải...</p>
              </div>
            </NewsContentShell>
          }
        >
          {children}
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
