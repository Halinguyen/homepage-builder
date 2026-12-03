"use client";

import { useEffect, useRef } from "react";

/** Độ trễ trước khi cuộn, giống `setTimeout(..., 100)` của bản gốc. */
const SCROLL_DELAY_MS = 100;

/**
 * Tự cuộn tới phần tử có id `targetId` MỘT LẦN khi dữ liệu trang đã sẵn sàng
 * VÀ trang đã tải xong (ảnh nền đã có kích thước).
 * Dùng ở trang tin tức để bỏ qua banner, đưa người đọc tới nội dung.
 */
export function useScrollToOnReady(targetId: string, isReady: boolean): void {
  const hasScrolledRef = useRef(false);

  useEffect(() => {
    if (!isReady || hasScrolledRef.current) return;
    let timeoutId: number | undefined;

    const scrollToTarget = () => {
      timeoutId = window.setTimeout(() => {
        const target = document.getElementById(targetId);
        if (!target || hasScrolledRef.current) return;
        // Đánh dấu tại thời điểm cuộn thật, để lần chạy effect bị huỷ không tính.
        hasScrolledRef.current = true;
        // scrollIntoView thay cho window.scrollTo: trang này cuộn trên <body>
        // (html và body cùng cao 100% + overflow-x hidden) nên window.scrollTo không có tác dụng.
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }, SCROLL_DELAY_MS);
    };

    if (document.readyState === "complete") {
      scrollToTarget();
    } else {
      window.addEventListener("load", scrollToTarget, { once: true });
    }
    return () => {
      window.removeEventListener("load", scrollToTarget);
      window.clearTimeout(timeoutId);
    };
  }, [isReady, targetId]);
}
