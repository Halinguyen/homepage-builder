import type { ReactNode } from "react";

import { DownloadBlock } from "@/components/sections/home/announcement/DownloadBlock";

/**
 * SECTION/NEWS/NewsContentShell — khung chung của trang danh sách tin và chi tiết tin
 * (bản gốc: phần bao ngoài giống nhau trong `tintuc/Contents.tsx` và `tintuc/Detail.tsx`).
 *
 * Chỉ dựng NỘI DUNG khung; thẻ `<section data-section="news-list|news-detail" id="section-…">` do
 * NewsListSection / NewsDetailSection viết thẳng (giá trị cố định, để detector đọc được từ mã nguồn).
 *
 * Bố cục:
 *   - Ảnh nền quyết định chiều cao section (desktop dùng chung ảnh với section announcement).
 *   - Lớp phủ: [ download (chỉ desktop) ] [ khung nội dung ]; khung nội dung = ảnh khung
 *     (`frameSrc` / `frameSrcMb`) quyết định kích thước, `children` phủ lên trên.
 * Bài viết/chuyên mục trong `children` mang `data-api-source`; ảnh nền và ảnh khung là slot tĩnh.
 */
const NEWS_DIR = "/assets/images/news";
const COMMON_DIR = "/assets/images/common";

interface NewsContentShellProps {
  /** Ảnh khung nội dung desktop (đường dẫn đầy đủ), vd "/assets/images/news/frame-news-list.png". */
  frameSrc: string;
  /** Ảnh khung nội dung mobile (đường dẫn đầy đủ, hậu tố --mb). */
  frameSrcMb: string;
  /** Class riêng của lớp phủ (hai trang khác nhau ở cách canh ngang). */
  innerClassName: string;
  /** Class của ảnh khung (trang danh sách dùng object-contain). */
  frameClassName?: string;
  children: ReactNode;
}

export function NewsContentShell({
  frameSrc,
  frameSrcMb,
  innerClassName,
  frameClassName = "w-full",
  children,
}: NewsContentShellProps) {
  return (
    <>
      <picture>
        <source media="(max-width: 768px)" srcSet={`${NEWS_DIR}/bg-news--mb.png`} />
        <source media="(min-width: 769px)" srcSet={`${COMMON_DIR}/bg-news.png`} />
        <img src={`${COMMON_DIR}/bg-news.png`} className="w-full object-contain" alt="banner" />
      </picture>

      <div
        data-element="section-inner"
        className={`absolute top-42 left-64 pc:left-241 pc:gap-33 ${innerClassName}`}
      >
        <div className="relative hidden pc:block">
          <DownloadBlock />
        </div>

        <div data-element="content-panel" className="relative">
          <picture>
            <source media="(max-width: 768px)" srcSet={frameSrcMb} />
            <source media="(min-width: 769px)" srcSet={frameSrc} />
            <img src={frameSrc} className={frameClassName} alt="banner" />
          </picture>
          {children}
        </div>
      </div>
    </>
  );
}
