import type { ReactNode } from "react";

import { SectionShell } from "@/components/ui/SectionShell";

/**
 * SECTION/NEWS/NewsContentShell — khung giấy chứa nội dung trang tin
 * (bản gốc: `.page2-news` + `.news-wrap` + `.news-title`).
 * Dùng chung cho trang danh sách tin (`news-list`) và trang chi tiết tin (`news-detail`):
 * `name` là tên section ghi ra `data-section`, id anchor là `section-{name}`.
 *
 * Ảnh nền (cuộn giấy) quyết định chiều cao section; nội dung bên trong tự cuộn
 * khi dài hơn khung.
 */

/** Tên section của hai trang tin. */
export type NewsSectionName = "news-list" | "news-detail";

/** id của section, dùng làm đích tự cuộn sau khi nạp xong dữ liệu. */
export function buildNewsSectionId(name: NewsSectionName): string {
  return `section-${name}`;
}

interface NewsContentShellProps {
  name: NewsSectionName;
  /** Tiêu đề lớn trên đầu khung (font thư pháp). */
  title: string;
  children: ReactNode;
}

export function NewsContentShell({ name, title, children }: NewsContentShellProps) {
  return (
    <SectionShell
      name={name}
      id={buildNewsSectionId(name)}
      backgroundPc="/assets/images/news/bg-news-content.jpg"
      backgroundMobile="/assets/images/news/bg-news-content--mb.jpg"
      className="mb:-mt-[1px]"
      innerClassName="flex justify-center pt-150 mb:pt-10"
    >
      <div className="relative mx-auto w-1240 pb-50 mb:w-965">
        {/* Tiêu đề khung */}
        <div
          data-element="news-heading"
          className="relative z-10 mx-auto flex h-107 w-610 items-center justify-center mb:h-115 mb:w-580 mb:pt-15"
        >
          <span className="fs-73 font-fzhbr tracking-[2px] text-[#fff08e] capitalize drop-shadow-[2px_2px_4px_#fff08e]">
            {title}
          </span>
        </div>
        {children}
      </div>
    </SectionShell>
  );
}
