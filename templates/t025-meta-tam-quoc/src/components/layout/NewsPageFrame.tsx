import type { ReactNode } from "react";

import { NewsBannerSection } from "@/components/sections/news/NewsBannerSection";
import {
  NewsContentShell,
  type NewsSectionName,
} from "@/components/sections/news/NewsContentShell";

import { LogoAge } from "./LogoAge";
import { MobileNavigation } from "./MobileNavigation";
import { SideMenu } from "./SideMenu";
import { SiteFooter } from "./SiteFooter";

/**
 * LAYOUT/NewsPageFrame — khung chung của trang danh sách tin và chi tiết tin
 * (bản gốc: phần `.web-container` của News.cshtml / NewsDetail.cshtml).
 *
 * Cấu trúc:
 *   - Desktop: MỘT ảnh nền dài (bg-news.jpg) quyết định chiều cao trang; toàn bộ
 *     nội dung nằm trong lớp phủ tuyệt đối trùm lên ảnh. Khung nội dung tin nằm
 *     đúng vào "tấm bảng" vẽ sẵn trong ảnh nền.
 *   - Mobile : lớp nội dung trở về dòng chảy bình thường, nền là ảnh đầu trang
 *     + màu đỏ sẫm; khung tin là "cuộn giấy" ghép từ 3 ảnh (đầu / thân lặp / đuôi).
 *
 * Section:
 *   - news-banner              : cụm giới thiệu game (NewsBannerSection)
 *   - news-list / news-detail  : tiêu đề lớn + nội dung (`children`) trong NewsContentShell
 */

/** Trang tin đang dựng: ghi ra `data-page` và chọn tên section nội dung. */
export type NewsPage = NewsSectionName;

interface NewsPageFrameProps {
  page: NewsPage;
  /** Tiêu đề lớn của khung tin. */
  title: string;
  children: ReactNode;
}

export function NewsPageFrame({ page, title, children }: NewsPageFrameProps) {
  return (
    <>
      <MobileNavigation />
      <LogoAge />
      <SideMenu />

      <div data-page={page} className="relative block">
        {/* Ảnh nền desktop: quyết định chiều cao trang */}
        <img
          src="/assets/images/news/bg-news.jpg"
          alt=""
          className="block h-auto w-full mb:hidden"
        />

        <main className="absolute top-0 left-0 z-2 h-full w-full mb:relative mb:bg-[#8e1815] mb:bg-[url(/assets/images/news/bg-news--mb.jpg)] mb:bg-size-[100%] mb:bg-top mb:bg-no-repeat mb:pt-146">
          <NewsBannerSection />
          <NewsContentShell name={page} title={title}>
            {children}
          </NewsContentShell>
        </main>

        <SiteFooter />
      </div>
    </>
  );
}
