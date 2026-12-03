"use client";

import { useEffect } from "react";

/** Class khoá cuộn trên <body>, định nghĩa trong src/app/globals.css. */
const NO_SCROLL_CLASS = "no-scroll";

/**
 * Khoá cuộn trang khi `isLocked` = true (menu mobile hoặc popup đang mở),
 * giống `document.body.classList.add("no-scroll")` của bản gốc.
 */
export function useBodyScrollLock(isLocked: boolean): void {
  useEffect(() => {
    if (!isLocked) return;
    document.body.classList.add(NO_SCROLL_CLASS);
    return () => document.body.classList.remove(NO_SCROLL_CLASS);
  }, [isLocked]);
}
