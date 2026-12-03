import type { ReactNode } from "react";

/**
 * UI/SectionTitle — tiêu đề section dạng chữ tô gradient, hai bên có hoa văn
 * (bản gốc: `.title-page`).
 *
 * Cách viết nội dung giữ theo bản gốc: chữ cái đầu bọc trong <i> sẽ to hơn,
 * các đoạn chữ thường và dấu cách cứng (U+00A0, `NBSP`) xen giữa là các phần tử flex riêng.
 * Ví dụ: <SectionTitle>{NBSP}<i>M</i>ê<i>T</i>{`a ${NBSP}`}<i>T</i>{`ướng ${NBSP}`}</SectionTitle>
 *
 * Biến thể:
 *   "gold"    chữ vàng–trắng, viền sáng cam (mặc định: Tướng, Xếp Hạng)
 *   "crimson" chữ đỏ, viền sáng kem, hoa văn riêng (Đặc Sắc)
 */
type SectionTitleVariant = "gold" | "crimson";

interface SectionTitleProps {
  variant?: SectionTitleVariant;
  children: ReactNode;
}

/** Dấu cách cứng dùng khi viết nội dung tiêu đề. */
export const NBSP = " ";

const BASE_CLASS =
  "text-gradient relative z-3 flex items-center justify-center text-center font-obelix font-bold " +
  "fs-48 lh-130 tracking-[2px] mb:tracking-[--spacing(2)] " +
  // Hoa văn hai bên (::before / ::after)
  "before:block before:h-68 before:w-139 before:bg-contain before:bg-no-repeat before:content-[''] " +
  "after:block after:h-68 after:w-139 after:bg-contain after:bg-no-repeat after:content-[''] " +
  "mb:before:h-48 mb:before:w-86 mb:after:h-48 mb:after:w-86 " +
  // Chữ cái nhấn (thẻ <i>)
  "[&_i]:fs-73 [&_i]:mb-20 [&_i]:not-italic [&_i:last-child]:ml-15 " +
  "mb:[&_i]:fs-40 mb:[&_i]:mb-10 mb:[&_i:last-child]:ml-5";

const VARIANT_CLASS: Record<SectionTitleVariant, string> = {
  gold:
    "bg-[linear-gradient(to_bottom,#ffeca0_30%,#ffffff_100%)] text-[#ffeca0] [filter:drop-shadow(2px_4px_6px_#ff7800)] " +
    "before:mr-15 before:bg-[url(/assets/images/common/decor-title-left.png)] " +
    "after:bg-[url(/assets/images/common/decor-title-right.png)] mb:fs-29 mb:lh-66 mb:before:mr-10",
  crimson:
    "bg-[linear-gradient(to_bottom,#bc3a39_30%,#922b35_100%)] text-[#922b35] [filter:drop-shadow(4px_8px_10px_#fff5de)] " +
    "before:mr-25 before:bg-[url(/assets/images/home/features/decor-title-left.png)] " +
    "after:ml-25 after:bg-[url(/assets/images/home/features/decor-title-right.png)] " +
    // Mobile: tiêu đề Đặc Sắc to hơn và kéo sát section trên/dưới
    "mb:fs-46 mb:-mt-20 mb:-mb-10 mb:h-133 mb:lh-133 mb:before:mr-15 mb:before:bg-left mb:after:ml-15 mb:after:bg-right",
};

export function SectionTitle({ variant = "gold", children }: SectionTitleProps) {
  return (
    <div
      data-element="section-title"
      className={`${BASE_CLASS} ${VARIANT_CLASS[variant]}`}
    >
      {children}
    </div>
  );
}
