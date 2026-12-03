"use client";

import { type RefObject, useEffect, useState } from "react";

/**
 * Cho biết phần tử có đang nằm TRỌN trong khung nhìn hay không.
 * Kiểm tra lại mỗi lần cuộn và khi trang tải xong (giống hàm `io()` + `Vr()` của bản gốc,
 * dùng để bật/tắt hiệu ứng slogan và nút play ở hero).
 */
export function useInView(ref: RefObject<Element | null>): boolean {
  const [isFullyVisible, setIsFullyVisible] = useState(false);

  useEffect(() => {
    const check = () => {
      const element = ref.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      setIsFullyVisible(
        rect.top >= 0 &&
          rect.left >= 0 &&
          rect.bottom <= window.innerHeight &&
          rect.right <= window.innerWidth,
      );
    };

    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("load", check);
    // Trang có thể đã tải xong trước khi component gắn sự kiện.
    const timeoutId = window.setTimeout(check, 0);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("load", check);
      window.clearTimeout(timeoutId);
    };
  }, [ref]);

  return isFullyVisible;
}
