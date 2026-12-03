import type { ReactNode } from "react";

import { FooterNav } from "@/components/layout/FooterNav";
import { SectionShell } from "@/components/ui/SectionShell";
import { buildSectionAnchor } from "@/lib/urls";

/**
 * SECTION/NEWS/NewsContentShell — khung chứa nội dung trang tin
 * (bản gốc: `.page2-news` + `.news-wrap` + `.news-title`).
 * Dùng chung cho trang danh sách tin (`news-list`) và trang chi tiết tin (`news-detail`):
 * `name` là tên section ghi ra `data-section`, id anchor là `section-{name}`.
 *
 * Ảnh nền quyết định chiều cao section; nội dung bên trong tự cuộn khi dài hơn khung.
 * Mọi link tin tức đều kèm "#section-news-list" / "#section-news-detail" để trình duyệt
 * nhảy thẳng tới khung này, bỏ qua banner. Lớp nội dung vẫn mang thêm id "page-inner"
 * của bản gốc vì link soạn trên CMS dùng anchor này.
 * Thanh FooterNav (chỉ desktop) dán đáy lớp nội dung.
 */
/** Tên section của hai trang tin. */
export type NewsSectionName = "news-list" | "news-detail";

/** id anchor đặc thù của bản gốc, đặt trên lớp nội dung. */
const LEGACY_INNER_ID = "page-inner";

interface NewsContentShellProps {
  name: NewsSectionName;
  /** Tiêu đề lớn trên đầu khung. */
  title: string;
  children: ReactNode;
}

export function NewsContentShell({ name, title, children }: NewsContentShellProps) {
  return (
    <SectionShell
      name={name}
      id={buildSectionAnchor(name).slice(1)}
      backgroundPc="/assets/images/news/bg-news-content.webp"
      backgroundMobile="/assets/images/news/bg-news-content--mb.webp"
      className="mb:-mt-[1px]"
      innerId={LEGACY_INNER_ID}
      innerClassName="flex justify-center pt-150 mb:pt-94"
    >
      <div className="relative mx-auto w-1240 pb-50 mb:w-965">
        {/* Tiêu đề khung */}
        <div
          data-element="news-heading"
          className="relative z-10 mx-auto flex h-165 w-610 items-center justify-center mb:h-115 mb:w-580 mb:pt-15"
        >
          <span className="fs-50 font-black tracking-[2px] text-[#6b1a2e] uppercase [filter:drop-shadow(0_0_5px_#ffef5d)_drop-shadow(0_0_5px_#ffef5d)] mb:text-[3.8vw]">
            {title}
          </span>
        </div>
        {children}
      </div>
      <FooterNav />
    </SectionShell>
  );
}
