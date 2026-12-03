import type { ReactNode } from "react";

/**
 * SECTION/NEWS/NewsContentShell — khung chứa nội dung trang tin (bản gốc: `.news-section` + `h2.news-title`).
 * Dùng chung cho trang danh sách tin và trang chi tiết tin. `name` là tên section ghi ra
 * `data-section`; id anchor là `section-{name}`.
 *
 * Khung giấy là một phần của ảnh nền trang (PageBackdrop); section này chỉ đặt
 * vùng nội dung đúng vào khung đó: rộng 1400px, cao 2036px ở desktop, tự cao ở mobile.
 * Tiêu đề lớn ở giữa có hai hoạ tiết góc hai bên (vẽ bằng ::before / ::after).
 */

/** Tên section của hai trang tin. */
export type NewsSectionName = "news-list" | "news-detail";

/** id của section (đích anchor `#section-news-list` / `#section-news-detail`). */
export function buildNewsSectionId(name: NewsSectionName): string {
  return `section-${name}`;
}

/** Hoạ tiết hai bên tiêu đề. */
const TITLE_ORNAMENT_CLASS = [
  "before:mt-40 before:block before:h-72 before:w-393 before:bg-cover before:bg-left-top before:bg-no-repeat before:content-['']",
  "before:mr-[calc(var(--spacing)*-200)] before:bg-[url(/assets/images/news/frame-corner-left.png)]",
  "after:mt-40 after:block after:h-72 after:w-393 after:bg-cover after:bg-left-top after:bg-no-repeat after:content-['']",
  "after:ml-[calc(var(--spacing)*-200)] after:bg-[url(/assets/images/news/frame-corner-right.png)]",
  "mb:before:mt-30 mb:before:h-53 mb:before:w-290 mb:before:mr-[calc(var(--spacing)*-150)]",
  "mb:after:mt-30 mb:after:h-53 mb:after:w-290 mb:after:ml-[calc(var(--spacing)*-150)]",
].join(" ");

interface NewsContentShellProps {
  name: NewsSectionName;
  /** Tiêu đề lớn của khung. */
  title: string;
  children: ReactNode;
}

export function NewsContentShell({ name, title, children }: NewsContentShellProps) {
  return (
    <section
      id={buildNewsSectionId(name)}
      data-section={name}
      className="relative mx-auto mt-10 block h-2036 w-1400 overflow-hidden px-140 pt-100 pb-130 mb:h-auto mb:w-full mb:px-20 mb:pt-80 mb:pb-30"
    >
      <div>
        <h2
          data-element="news-heading"
          className={`fs-60 mb-20 flex items-center justify-center bg-[linear-gradient(to_right,#2951cb_30%,#93b6f4)] bg-clip-text text-center font-bold text-transparent uppercase mb:fs-40 ${TITLE_ORNAMENT_CLASS}`}
        >
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}
