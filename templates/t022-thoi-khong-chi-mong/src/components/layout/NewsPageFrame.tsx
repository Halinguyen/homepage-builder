import type { ReactNode } from "react";

import { NewsBannerSection } from "@/components/sections/news/NewsBannerSection";
import type { NewsSectionName } from "@/components/sections/news/NewsContentShell";
import { PageBackdrop } from "@/components/ui/PageBackdrop";
import { VideoModalProvider } from "@/providers/VideoModalProvider";

import { MobileNavigation } from "./MobileNavigation";
import { SectionNav } from "./SectionNav";
import { SideMenu } from "./SideMenu";
import { SiteFooter } from "./SiteFooter";

/**
 * LAYOUT/NewsPageFrame — khung chung của trang danh sách tin và chi tiết tin
 * (bản gốc: phần <body> của `_HomeLayout.cshtml` ở các trang `News.cshtml` / `NewsDetail.cshtml`).
 *
 * Thứ tự từ trên xuống:
 *   MobileNavigation (mobile)  ->  PageBackdrop (ảnh nền + section) -> SiteFooter
 * Lớp nổi: SectionNav (nút xếp hạng + nút TOP), SideMenu (desktop),
 * popup video (VideoModalProvider, có nút X ở trang tin).
 *
 * Section:
 *   - news-banner              : màn đầu thu gọn (NewsBannerSection)
 *   - news-list / news-detail  : khung nội dung (`children`, dùng NewsContentShell)
 *
 * Cơ chế nền: MỘT ảnh nền dài (bg-news.jpg) quyết định chiều cao trang, xem `ui/PageBackdrop`.
 */
interface NewsPageFrameProps {
  /** Trang tin đang dựng: ghi ra `data-page`. */
  page: NewsSectionName;
  children: ReactNode;
}

export function NewsPageFrame({ page, children }: NewsPageFrameProps) {
  return (
    <VideoModalProvider hasCloseButton>
      <div data-page={page} className="mx-auto w-full">
        <MobileNavigation isHomePage={false} />
        <PageBackdrop
          backgroundPc="/assets/images/news/bg-news.jpg"
          backgroundMobile="/assets/images/news/bg-news--mb.jpg"
        >
          <NewsBannerSection />
          {children}
        </PageBackdrop>
        <SiteFooter />
        <SectionNav isHomePage={false} />
        <SideMenu isHomePage={false} isCollapsible={false} />
      </div>
    </VideoModalProvider>
  );
}
