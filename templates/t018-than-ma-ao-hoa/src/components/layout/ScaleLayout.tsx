"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect } from "react";

import { DESIGN } from "@/config/site.config";
import { getDeviceOs, getSystem } from "@/lib/device";
import { LAYOUT_IDS } from "@/lib/scroll";
import {
  HOME_PATH,
  isNewsDetailPath,
  isNewsListPath,
  RANKING_PATH,
} from "@/lib/urls";

/**
 * LAYOUT/ScaleLayout — khung co giãn của toàn site
 * (bản gốc: `ClientLayout` + `ClientLayoutContainer`).
 * Block/element: `scale-layout` (khung cuộn #scaleWrapper).
 *
 * 1. THU/PHÓNG: sân khấu #transformWrapper rộng cố định (768 / 1920 / 2560px, đặt
 *    trong CSS) được scale theo tỉ lệ chiều rộng màn hình / chiều rộng cơ sở.
 *    Tính lại mỗi khi đổi kích thước cửa sổ.
 * 2. CLASS THEO TRANG + THIẾT BỊ: gắn class khoảng đệm cho khung cuộn và bật/tắt
 *    chế độ cuộn theo từng section. Thiết bị xét theo user agent (không theo chiều rộng).
 *    Bảng quy tắc nằm trong hàm `applyPageClasses`.
 *
 * CSS tương ứng: src/styles/scale-layout.css.
 */

/** Chọn chiều rộng thiết kế theo chiều rộng màn hình. */
function getScaleBase(viewportWidth: number): number {
  if (viewportWidth <= DESIGN.screenMax.mobile) return DESIGN.scaleBase.mobile;
  if (viewportWidth <= DESIGN.screenMax.desktop) return DESIGN.scaleBase.desktop;
  return DESIGN.scaleBase.wide;
}

/** Scale sân khấu cho vừa chiều rộng màn hình. */
function scaleStage(): void {
  const stage = document.getElementById(LAYOUT_IDS.transformWrapper);
  if (!stage) return;
  const viewportWidth = window.innerWidth;
  stage.style.transform = `scale(${viewportWidth / getScaleBase(viewportWidth)})`;
}

/**
 * Gắn class theo trang và thiết bị (giữ nguyên quy tắc bản gốc; class chỉ được
 * thêm, không gỡ, vì bản gốc tải lại trang khi đổi trang):
 *
 *   Khung cuộn (#scaleWrapper)
 *     trang chủ + mobile           -> margin-home-mobile
 *     /bang-xep-hang + mobile      -> padding-ranking
 *     /tin-tuc, /tin-tuc/danh-muc/* + mobile (không iOS) -> padding-news
 *     /tin-tuc, /tin-tuc/danh-muc/* + iOS                -> padding-news-ios
 *     /tin-tuc/{slug} + máy tính   -> padding-news-detail
 *     /tin-tuc/{slug} + mobile     -> padding-news-detail-mobile
 *   Vùng section (#container-page)
 *     trang con hoặc mobile        -> bỏ class container-page (tắt cuộn theo trang)
 */
function applyPageClasses(pathname: string): void {
  const scaleWrapper = document.getElementById(LAYOUT_IDS.scaleWrapper);
  const containerPage = document.getElementById(LAYOUT_IDS.containerPage);
  if (!scaleWrapper) return;

  const isMobileSystem = getSystem() === "MB";
  const isIos = getDeviceOs() === "IOS";
  const isHome = pathname === HOME_PATH;
  const isNewsList = isNewsListPath(pathname);
  const isNewsDetail = isNewsDetailPath(pathname);

  if (isHome && isMobileSystem) scaleWrapper.classList.add("margin-home-mobile");
  if (!isHome || isMobileSystem) containerPage?.classList.remove("container-page");
  if (pathname === RANKING_PATH && isMobileSystem) scaleWrapper.classList.add("padding-ranking");
  if (isNewsList && isMobileSystem) {
    scaleWrapper.classList.add(isIos ? "padding-news-ios" : "padding-news");
  }
  if (isNewsDetail) {
    scaleWrapper.classList.add(
      isMobileSystem ? "padding-news-detail-mobile" : "padding-news-detail",
    );
  }
}

export function ScaleLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    scaleStage();
    window.addEventListener("resize", scaleStage);
    return () => window.removeEventListener("resize", scaleStage);
  }, []);

  useEffect(() => {
    applyPageClasses(pathname);
  }, [pathname]);

  return (
    <main id={LAYOUT_IDS.scaleWrapper} data-element="scale-layout">
      <div id={LAYOUT_IDS.transformWrapper}>{children}</div>
    </main>
  );
}
