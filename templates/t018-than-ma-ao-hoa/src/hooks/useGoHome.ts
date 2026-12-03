"use client";

import { usePathname } from "next/navigation";

import { useViewport } from "@/hooks/useViewport";
import { scrollToPageTop } from "@/lib/scroll";
import { HOME_PATH } from "@/lib/urls";

/**
 * Hàm xử lý mục "Trang chủ" của thanh menu: ở trang con thì về "/",
 * ở trang chủ thì cuộn về đầu trang (desktop cuộn tới hero, mobile cuộn khung về 0).
 */
export function useGoHome(): () => void {
  const pathname = usePathname();
  const { isDesktop } = useViewport();

  return () => {
    if (pathname !== HOME_PATH) {
      window.location.href = HOME_PATH;
      return;
    }
    scrollToPageTop(isDesktop);
  };
}
