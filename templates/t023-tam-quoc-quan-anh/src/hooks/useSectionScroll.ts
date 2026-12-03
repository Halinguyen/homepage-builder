"use client";

import { type RefObject, useEffect, useRef } from "react";

import { SECTION_SNAP_MIN_WIDTH } from "@/config/site.config";

/** Thời gian coi như một lần cuộn mượt đã xong. */
const MENU_SCROLL_LOCK_MS = 800;
const SNAP_SCROLL_LOCK_MS = 700;
const SNAP_COOLDOWN_EXTRA_MS = 100;

/**
 * Cuộn tới section theo id (dùng cho menu) và hỗ trợ mở trang kèm "#id".
 * Bản gốc: `scrollToId` + effect đọc `window.location.hash` trong page/Home.tsx.
 *
 * Trả về:
 *  - `scrollToSection(id)`: cuộn mượt tới section và cập nhật hash trên URL.
 *  - `isProgrammaticScrollRef`: cờ "đang cuộn do code" để tính năng tự hít
 *    (useSectionSnap) không chen vào giữa chừng.
 */
export function useSectionScroll(): {
  scrollToSection: (sectionId: string) => void;
  isProgrammaticScrollRef: RefObject<boolean>;
} {
  const isProgrammaticScrollRef = useRef(false);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (!element) return;
    isProgrammaticScrollRef.current = true;
    element.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${sectionId}`);
    window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, MENU_SCROLL_LOCK_MS);
  };

  // Mở trang với "#section-..." thì cuộn tới section đó.
  useEffect(() => {
    const sectionId = window.location.hash.slice(1);
    if (!sectionId) return;
    const element = document.getElementById(sectionId);
    if (!element) return;
    isProgrammaticScrollRef.current = true;
    element.scrollIntoView({ behavior: "smooth", block: "start" });
    const timeoutId = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, MENU_SCROLL_LOCK_MS);
    return () => window.clearTimeout(timeoutId);
  }, []);

  return { scrollToSection, isProgrammaticScrollRef };
}

/**
 * Tự hít (snap) về đầu section khi section lọt vào khung nhìn, chỉ trên màn hình
 * rộng hơn SECTION_SNAP_MIN_WIDTH. Bản gốc: hook `useAutoScrollOnInView`.
 *
 * @param sectionId  id section cần hít.
 * @param isInView   section đang lộ >= 30% trong khung nhìn.
 * @param viewportWidth chiều rộng cửa sổ hiện tại.
 * @param isProgrammaticScrollRef cờ dùng chung từ useSectionScroll.
 */
export function useSectionSnap(
  sectionId: string,
  isInView: boolean,
  viewportWidth: number,
  isProgrammaticScrollRef: RefObject<boolean>,
): void {
  const isCoolingDownRef = useRef(false);

  useEffect(() => {
    if (!isInView) return;
    if (viewportWidth <= SECTION_SNAP_MIN_WIDTH) return;
    if (isProgrammaticScrollRef.current || isCoolingDownRef.current) return;

    const element = document.getElementById(sectionId);
    if (!element) return;

    isProgrammaticScrollRef.current = true;
    isCoolingDownRef.current = true;
    element.scrollIntoView({ behavior: "smooth", block: "start" });

    const unlockId = window.setTimeout(() => {
      isProgrammaticScrollRef.current = false;
    }, SNAP_SCROLL_LOCK_MS);
    const cooldownId = window.setTimeout(() => {
      isCoolingDownRef.current = false;
    }, SNAP_SCROLL_LOCK_MS + SNAP_COOLDOWN_EXTRA_MS);

    return () => {
      window.clearTimeout(unlockId);
      window.clearTimeout(cooldownId);
    };
  }, [sectionId, isInView, viewportWidth, isProgrammaticScrollRef]);
}
