import type { ReactNode } from "react";

/**
 * SECTION/NEWS/NewsContentShell — khung nội dung của trang danh sách tin và chi tiết tin
 * (bản gốc: `.news-section` + tiêu đề lớn).
 * `name` là tên section ghi ra `data-section`; id anchor là `section-{name}`.
 *
 * Desktop: khung nằm đúng vào "tấm bảng" vẽ sẵn trong ảnh nền của NewsPageFrame.
 * Mobile : "cuộn giấy" ghép từ 3 ảnh (đầu / thân lặp / đuôi); tiêu đề đè lên mép trên.
 */

/** Tên section của hai trang tin. */
export type NewsSectionName = "news-list" | "news-detail";

/** id của section (đích anchor `#section-news-list` / `#section-news-detail`). */
export function buildNewsSectionId(name: NewsSectionName): string {
  return `section-${name}`;
}

interface NewsContentShellProps {
  name: NewsSectionName;
  /** Tiêu đề lớn của khung tin. */
  title: string;
  children: ReactNode;
}

/** Kiểu tiêu đề theo trang: danh sách chữ rỗng ruột nền vàng; chi tiết chữ trắng thư pháp, to hơn. */
const TITLE_CLASS: Record<NewsSectionName, string> = {
  "news-list": "fs-73 lh-118 font-league font-normal text-transparent italic mb:fs-42 mb:lh-67",
  "news-detail": "fs-123 lh-130 font-crozzoe font-normal text-white not-italic mb:fs-80 mb:lh-80",
};

export function NewsContentShell({ name, title, children }: NewsContentShellProps) {
  return (
    <section
      data-section={name}
      id={buildNewsSectionId(name)}
      className="mx-auto mt-245 w-1230 px-68 mb:mt-48 mb:h-auto mb:w-full mb:px-0 mb:before:block mb:before:h-92 mb:before:w-full mb:before:bg-[url(/assets/images/news/bg-paper-top--mb.png)] mb:before:bg-size-[100%] mb:before:bg-no-repeat mb:before:content-[''] mb:after:-mt-[1px] mb:after:block mb:after:h-92 mb:after:w-full mb:after:bg-[url(/assets/images/news/bg-paper-bottom--mb.png)] mb:after:bg-size-[100%] mb:after:bg-no-repeat mb:after:content-['']"
    >
      <div className="mb:relative mb:-mt-[1px] mb:bg-[url(/assets/images/news/bg-paper-body--mb.png)] mb:bg-size-[100%] mb:bg-repeat-y mb:pt-10 mb:pr-35 mb:pl-40">
        <h2
          data-element="news-heading"
          className={`mb-20 flex items-center justify-center bg-[linear-gradient(to_bottom,#ffc945_30%,#fff9a4)] bg-clip-text text-center uppercase mb:absolute mb:-top-81 mb:left-0 mb:z-2 mb:w-full mb:pl-16 ${TITLE_CLASS[name]}`}
        >
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}
