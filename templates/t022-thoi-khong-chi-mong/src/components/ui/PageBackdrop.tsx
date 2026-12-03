import type { ReactNode } from "react";

/**
 * UI/PageBackdrop — khung nền của CẢ TRANG (bản gốc: `main` + `.bg-section` + `.main-container`).
 *
 * Cơ chế layout của bản gốc, cần giữ khi sửa trang:
 *   1. MỘT ảnh nền dài cho toàn trang (`backgroundPc` / `backgroundMobile`), là thẻ
 *      <img> rộng 100%: chính ảnh này quyết định CHIỀU CAO của trang.
 *   2. Các section (`children`) nằm trong lớp phủ tuyệt đối trùm kín ảnh nền và
 *      xếp chồng từ trên xuống; mỗi section có chiều cao cố định theo thiết kế
 *      để khớp với phần hình tương ứng trên ảnh nền.
 */
interface PageBackdropProps {
  /** Ảnh nền desktop (>= 1025px). */
  backgroundPc: string;
  /** Ảnh nền mobile (<= 1024px). */
  backgroundMobile: string;
  children: ReactNode;
}

export function PageBackdrop({
  backgroundPc,
  backgroundMobile,
  children,
}: PageBackdropProps) {
  return (
    <main className="relative z-1">
      <img
        src={backgroundPc}
        alt=""
        data-element="page-background"
        className="block h-auto w-full mb:hidden"
      />
      <img
        src={backgroundMobile}
        alt=""
        data-element="page-background-mobile"
        className="hidden h-auto w-full mb:block"
      />
      {/* Lớp phủ chứa các section */}
      <div
        data-element="page-sections"
        className="absolute top-0 left-0 z-4 h-full w-full"
      >
        {children}
      </div>
    </main>
  );
}
