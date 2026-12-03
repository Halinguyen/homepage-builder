import type { ReactNode } from "react";

/**
 * UI/SectionShell — khung chung của các section có ảnh nền
 * (bản gốc: `components/SectionWrapper.tsx`).
 *
 * Cơ chế layout, cần giữ khi tạo section mới:
 *   1. Ảnh nền (`backgroundPc` / `backgroundMobile`) là thẻ <img> rộng 100%:
 *      chính ảnh này quyết định CHIỀU CAO của section theo tỉ lệ ảnh.
 *   2. Nội dung (`children`) nằm trong lớp phủ tuyệt đối trùm kín ảnh nền,
 *      canh giữa cả hai chiều; section con thường tự định vị tuyệt đối bên trong.
 */
interface SectionShellProps {
  /** Tên chuẩn hoá của section, ghi ra `data-section` và `id="section-{name}"` (vd: "ranking"). */
  name: string;
  /** Ảnh nền desktop (>= 769px). */
  backgroundPc: string;
  /** Ảnh nền mobile (<= 768px). */
  backgroundMobile: string;
  children: ReactNode;
}

export function SectionShell({
  name,
  backgroundPc,
  backgroundMobile,
  children,
}: SectionShellProps) {
  return (
    <section id={`section-${name}`} data-section={name} className="relative overflow-hidden">
      {/* Ảnh nền: quyết định chiều cao section */}
      <img
        src={backgroundMobile}
        className="w-full object-contain pc:hidden"
        alt="section background mobile"
      />
      <img
        src={backgroundPc}
        className="hidden w-full object-contain pc:block"
        alt="section background desktop"
      />

      {/* Lớp nội dung trùm kín ảnh nền */}
      <div
        data-element="section-inner"
        className="absolute inset-0 z-10 flex h-full w-full items-center justify-center"
      >
        {children}
      </div>
    </section>
  );
}
