"use client";

import { type ReactNode, useSyncExternalStore } from "react";

const subscribeNoop = () => () => {};

/**
 * UI/ClientOnly — chỉ render `children` ở trình duyệt, bỏ qua khi dựng HTML phía server.
 * Dùng bọc các slider Swiper: thư viện này đọc thời gian hiện tại ngay khi render
 * nên không dựng trước (prerender) được. Bản gốc là SPA nên cũng chỉ render ở trình duyệt.
 */
export function ClientOnly({ children }: { children: ReactNode }) {
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  return isClient ? children : null;
}
