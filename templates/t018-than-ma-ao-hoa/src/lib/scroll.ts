/**
 * SCROLL — id của các phần tử khung và hàm cuộn dùng chung.
 * Trang KHÔNG cuộn trên body: vùng cuộn là #scaleWrapper (và #container-page
 * ở trang chủ desktop). Xem src/styles/scale-layout.css.
 */

/** id của các phần tử khung (dùng trong ScaleLayout và CSS). */
export const LAYOUT_IDS = {
  /** Khung cuộn cao 100vh. */
  scaleWrapper: "scaleWrapper",
  /** Sân khấu được scale. */
  transformWrapper: "transformWrapper",
  /** Vùng chứa các section (cuộn theo trang ở trang chủ desktop). */
  containerPage: "container-page",
  /** Footer cuối trang chủ. */
  homeFooter: "home-footer",
  /** Footer của trang con và mobile. */
  siteFooter: "site-footer",
  /** Section đầu tiên (hero). */
  hero: "section-hero",
} as const;

/** Cuộn về đầu trang: desktop cuộn tới hero, mobile cuộn khung về 0. */
export function scrollToPageTop(isDesktopLayout: boolean): void {
  if (isDesktopLayout) {
    document
      .getElementById(LAYOUT_IDS.hero)
      ?.scrollIntoView({ behavior: "smooth", block: "start", inline: "center" });
    return;
  }
  document
    .getElementById(LAYOUT_IDS.scaleWrapper)
    ?.scrollTo({ top: 0, behavior: "smooth" });
}
