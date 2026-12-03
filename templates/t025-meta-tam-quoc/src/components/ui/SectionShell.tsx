import type { ReactNode } from "react";

/**
 * UI/SectionShell — khung chung của mọi section trang chủ (bản gốc: `.section` + `.container`).
 *
 * Cơ chế layout của bản gốc, cần giữ khi tạo section mới:
 *   1. Ảnh nền (`backgroundPc` / `backgroundMobile`) là thẻ <img> rộng 100%:
 *      chính ảnh này quyết định CHIỀU CAO của section theo tỉ lệ ảnh.
 *   2. Nội dung (`children`) nằm trong lớp phủ tuyệt đối trùm kín ảnh nền
 *      (`.container`), định vị bằng margin/padding theo px thiết kế.
 */
interface SectionShellProps {
  /** Tên chuẩn hoá của section, ghi ra `data-section` (vd: "hero"). */
  name: string;
  /** id cho anchor điều hướng. */
  id: string;
  /** Ảnh nền desktop (>= 1025px). */
  backgroundPc: string;
  /** Ảnh nền mobile (<= 1024px). */
  backgroundMobile: string;
  /** Class bổ sung cho thẻ <section> (vd: z-index, margin chồng mép ở mobile). */
  className?: string;
  /** Class bổ sung cho lớp nội dung (padding, cách xếp con). */
  innerClassName?: string;
  children: ReactNode;
}

const BACKGROUND_CLASS = "relative z-1 h-auto w-full";

export function SectionShell({
  name,
  id,
  backgroundPc,
  backgroundMobile,
  className = "",
  innerClassName = "",
  children,
}: SectionShellProps) {
  return (
    <section id={id} data-section={name} className={`relative ${className}`}>
      {/* Ảnh nền: quyết định chiều cao section */}
      <img src={backgroundPc} alt="" className={`block mb:hidden ${BACKGROUND_CLASS}`} />
      <img
        src={backgroundMobile}
        alt=""
        className={`hidden mb:block ${BACKGROUND_CLASS}`}
      />

      {/* Lớp nội dung trùm kín ảnh nền */}
      <div
        data-element="section-inner"
        className={`absolute top-0 left-0 z-2 h-full w-full ${innerClassName}`}
      >
        {children}
      </div>
    </section>
  );
}
