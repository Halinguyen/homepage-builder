"use client";

import { useEffect } from "react";

/**
 * Sau `delayMs`, cuộn mượt tới phần tử có id `targetId` (bản gốc: các
 * `setTimeout(() => el.scrollIntoView(...))` ở trang tin, chi tiết tin, xếp hạng).
 * Dùng để bỏ qua banner, đưa người đọc tới nội dung chính của trang con.
 *
 * @param rerunKey đổi giá trị này để cuộn lại (vd: khi bố cục mobile/desktop thay đổi).
 */
export function useScrollToOnReady(
  targetId: string,
  delayMs: number,
  options: ScrollIntoViewOptions,
  rerunKey: string,
): void {
  const { block, inline } = options;

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: "smooth", block, inline });
    }, delayMs);
    return () => window.clearTimeout(timeoutId);
  }, [targetId, delayMs, block, inline, rerunKey]);
}
