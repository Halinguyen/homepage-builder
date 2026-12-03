"use client";

import { useSyncExternalStore } from "react";

import { DESIGN } from "@/config/site.config";

function subscribeToResize(onChange: () => void): () => void {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

export interface Viewport {
  /** Chiều rộng cửa sổ (px). 0 = chưa xác định (render phía server và lần render đầu ở trình duyệt). */
  width: number;
  /** true khi đang ở bố cục desktop (rộng hơn 768px). */
  isDesktop: boolean;
}

/**
 * Chiều rộng cửa sổ và bố cục mobile/desktop (bản gốc: hook `useResize`).
 *   mobile  <= 768px (khung thiết kế 768) | desktop > 768px (khung thiết kế 1920).
 *
 * Nhiều section có HAI bản markup riêng cho mobile và desktop; chúng chỉ render sau khi
 * `width` khác 0 (đúng như bản gốc: state khởi tạo rỗng, không render gì khi chưa biết).
 */
export function useViewport(): Viewport {
  const width = useSyncExternalStore(
    subscribeToResize,
    () => window.innerWidth,
    () => 0,
  );
  return { width, isDesktop: width > DESIGN.screenMax.mobile };
}
