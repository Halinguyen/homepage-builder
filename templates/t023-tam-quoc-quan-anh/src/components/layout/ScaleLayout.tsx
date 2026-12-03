"use client";

import { type ReactNode, useEffect, useRef } from "react";

import { DESIGN } from "@/config/site.config";
import { getDeviceOs } from "@/lib/device";

/**
 * LAYOUT/ScaleLayout — khung co giãn bao toàn bộ nội dung trang
 * (bản gốc: `components/ScaleLayout.tsx`). ĐÂY LÀ CƠ CHẾ RESPONSIVE CỦA SITE.
 *
 * Cấu trúc:
 *   <section class="h-screen">        cao đúng một màn hình
 *     <div id="scaleWrapper">          vùng cuộn dọc của trang
 *       <div id="transformWrapper">    khung thiết kế rộng cố định (768 / 1920 / 2560px, đặt bằng CSS)
 *         {children}                   các section, viết bằng px của khung thiết kế
 *
 * Mỗi lần đổi kích thước cửa sổ, khung thiết kế được
 * `transform: scale(chiều rộng cửa sổ / chiều rộng khung)` nên mọi thứ bên trong
 * luôn giữ đúng tỉ lệ thiết kế. Chiều rộng khung và style: src/styles/scale-layout.css.
 */

/** Chọn khung thiết kế theo chiều rộng cửa sổ. */
function getScaleBase(viewportWidth: number): number {
  if (viewportWidth <= DESIGN.screenMax.mobile) return DESIGN.scaleBase.mobile;
  if (viewportWidth <= DESIGN.screenMax.desktop) return DESIGN.scaleBase.desktop;
  return DESIGN.scaleBase.wide;
}

export function ScaleLayout({ children }: { children: ReactNode }) {
  const frameRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const applyScale = () => {
      const viewportWidth = window.innerWidth;
      const scale = viewportWidth / getScaleBase(viewportWidth);
      frame.style.transform = `scale(${scale})`;
    };
    applyScale();

    // Chừa khoảng trống cuối trang cho thanh công cụ của trình duyệt di động.
    const deviceOs = getDeviceOs();
    if (deviceOs === "ADR") frame.classList.add("isADRHome");
    if (deviceOs === "IOS") frame.classList.add("isIOSHome");

    window.addEventListener("resize", applyScale);
    return () => window.removeEventListener("resize", applyScale);
  }, []);

  return (
    <section data-element="scale-layout" className="h-screen">
      <div id="scaleWrapper">
        <div id="transformWrapper" ref={frameRef}>
          {children}
        </div>
      </div>
    </section>
  );
}
