"use client";

import { type RefObject, useEffect, useState } from "react";

/** Ngưỡng mặc định của bản gốc: phần tử lộ ra 10% thì coi là "đang thấy". */
const DEFAULT_THRESHOLD = 0.1;

/**
 * Theo dõi phần tử có đang nằm trong khung nhìn hay không (IntersectionObserver).
 * Dùng để bật/tắt hiệu ứng theo section: chữ slogan bay vào, lá rơi...
 */
export function useInView(
  ref: RefObject<Element | null>,
  threshold: number = DEFAULT_THRESHOLD,
): boolean {
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setIsInView(entry.isIntersecting));
      },
      { threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, threshold]);

  return isInView;
}
