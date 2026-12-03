"use client";

import { type ReactNode, useRef } from "react";

import { useInView } from "@/hooks/useInView";

/**
 * UI/SectionShell — khung chung của MỌI section (bản gốc: `.page`).
 *
 * Cơ chế layout của bản gốc, cần giữ khi tạo section mới:
 *   1. Ảnh nền (`backgroundPc` / `backgroundMobile`) là thẻ <img> rộng 100%:
 *      chính ảnh này quyết định CHIỀU CAO của section theo tỉ lệ ảnh
 *      (trừ khi `className` đặt chiều cao cố định, phần ảnh thừa bị cắt).
 *   2. Nội dung (`children`) nằm trong lớp phủ tuyệt đối trùm kín ảnh nền
 *      (`.page-inner`), định vị bằng margin/padding theo px thiết kế.
 *
 * Section tự gắn `data-in-view="true|false"` khi vào/ra khung nhìn. Phần tử con
 * bật hiệu ứng theo trạng thái này bằng class:
 *   group-data-[in-view=true]/section:animate-fly-in
 */
interface SectionShellProps {
  /** Tên chuẩn hoá của section, ghi ra `data-section` (vd: "hero"). */
  name: string;
  /** id cho anchor điều hướng. */
  id?: string;
  /** Ảnh nền desktop (>= 1025px). */
  backgroundPc: string;
  /** Ảnh nền mobile (<= 1024px). */
  backgroundMobile: string;
  /** Class bổ sung cho thẻ <section> (vd: chiều cao cố định). */
  className?: string;
  /** Class của lớp nội dung (thường là padding-top riêng của section). */
  innerClassName?: string;
  /** id của lớp nội dung (dùng làm đích anchor của trang tin). */
  innerId?: string;
  /** Nội dung nằm ngoài lớp nội dung nhưng vẫn trong section (vd: thanh nav đáy). */
  outerSlot?: ReactNode;
  children: ReactNode;
}

/** Padding-top mặc định của lớp nội dung: 30px (desktop) / 15px (mobile). */
const DEFAULT_INNER_CLASS = "pt-30 mb:pt-15";

export function SectionShell({
  name,
  id,
  backgroundPc,
  backgroundMobile,
  className = "",
  innerClassName = DEFAULT_INNER_CLASS,
  innerId,
  outerSlot,
  children,
}: SectionShellProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef);

  return (
    <section
      ref={sectionRef}
      id={id}
      data-section={name}
      data-in-view={isInView}
      className={`group/section relative w-full overflow-hidden ${className}`}
    >
      {/* Ảnh nền: quyết định chiều cao section */}
      <img
        src={backgroundPc}
        alt=""
        className="relative z-1 block h-auto w-full mb:hidden"
      />
      <img
        src={backgroundMobile}
        alt=""
        className="relative z-1 hidden h-auto w-full mb:block"
      />

      {/* Lớp nội dung trùm kín ảnh nền */}
      <div
        id={innerId}
        data-element="section-inner"
        className={`absolute top-0 left-0 z-2 h-full w-full ${innerClassName}`}
      >
        {children}
      </div>

      {outerSlot}
    </section>
  );
}
