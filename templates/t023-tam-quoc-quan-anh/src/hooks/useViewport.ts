"use client";

import { useSyncExternalStore } from "react";

import { DESIGN } from "@/config/site.config";

function subscribeToResize(onChange: () => void): () => void {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

export interface Viewport {
  /** Chiều rộng cửa sổ (px). */
  width: number;
  /** true khi đang ở bố cục desktop (rộng hơn 768px). */
  isDesktop: boolean;
}

/**
 * Chiều rộng cửa sổ trình duyệt và chế độ mobile/desktop, cập nhật khi đổi kích thước.
 * Width = 0 khi render phía server / lần render đầu (giống `useResize` của bản gốc
 * khởi tạo size = 0); khi đó coi như mobile, nên component phải xử lý được giá trị 0.
 */
export function useViewport(): Viewport {
  const width = useSyncExternalStore(
    subscribeToResize,
    () => window.innerWidth,
    () => 0,
  );
  return { width, isDesktop: width > DESIGN.screenMax.mobile };
}
