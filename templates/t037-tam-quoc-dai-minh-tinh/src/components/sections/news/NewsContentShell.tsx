import type { ReactNode } from "react";

import { DownloadBlock } from "@/components/sections/home/announcement/DownloadBlock";

/**
 * SECTION/NEWS/NewsContentShell — khung chung của trang danh sách tin và chi tiết tin
 * (bản gốc: phần bao ngoài giống nhau trong `tintuc/Contents.tsx` và `tintuc/Detail.tsx`).
 *
 * Bố cục:
 *   - Ảnh nền quyết định chiều cao section.
 *   - Lớp phủ: [ download (chỉ desktop) ] [ bảng nội dung viền đỏ ]
 *     Bảng nội dung = thanh tiêu đề (`header`: tab hoặc breadcrumb) + phần thân (`children`).
 * `id="section-{section}"` là đích của anchor (cuộn qua banner).
 */
const ASSET_DIR = "/assets/images/news";

interface NewsContentShellProps {
  /** Tên section: "news-list" hoặc "news-detail" (ghi ra `data-section` và id). */
  section: "news-list" | "news-detail";
  /** Nội dung thanh tiêu đề đỏ. */
  header: ReactNode;
  /** Nền của bảng: danh sách dùng nền trắng mờ, chi tiết dùng nền trắng đặc. */
  panelBackgroundClass: "bg-white/30" | "bg-white";
  children: ReactNode;
}

export function NewsContentShell({
  section,
  header,
  panelBackgroundClass,
  children,
}: NewsContentShellProps) {
  return (
    <section id={`section-${section}`} data-section={section} className="relative">
      <picture>
        <source
          media="(max-width: 768px)"
          srcSet={`${ASSET_DIR}/bg-news-content--mb.webp`}
        />
        <source media="(min-width: 769px)" srcSet={`${ASSET_DIR}/bg-news-content.webp`} />
        <img
          src={`${ASSET_DIR}/bg-news-content.webp`}
          className="w-full object-contain"
          alt="banner"
        />
      </picture>

      <div
        data-element="section-inner"
        className="absolute inset-0 flex h-[90%] justify-center pt-80 pc:gap-33 pc:pt-40"
      >
        <div className="relative hidden pc:block">
          <DownloadBlock />
        </div>

        <div
          data-element="content-panel"
          className={`relative w-[80%] border border-crimson shadow-[0_0_0_1px_rgba(209,26,26,0.08)] news-wide:w-[60%] ${panelBackgroundClass}`}
        >
          <div
            data-element="content-panel-header"
            className="border-b border-crimson bg-[url(/assets/images/news/bg-news-header.webp)] bg-cover bg-center bg-no-repeat px-16 py-12 pc:px-40"
          >
            {header}
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
