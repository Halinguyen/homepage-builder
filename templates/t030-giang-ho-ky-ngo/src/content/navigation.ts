import type { SiteLinkKey } from "@/components/ui/SiteLink";
import { HOME_PATH, NEWS_LIST_PATH } from "@/lib/urls";

import { HOME_SECTIONS } from "./sections";

/**
 * CONTENT/NAVIGATION — dữ liệu tĩnh của các menu.
 * Mỗi mục có `href` (link nội bộ cố định) HOẶC `linkKey` (URL lấy từ API config).
 */

export interface NavLinkItem {
  label: string;
  /** Link nội bộ cố định. */
  href?: string;
  /** Khoá URL trong API config (xem SiteLink). */
  linkKey?: SiteLinkKey;
}

export interface MobileMenuItem extends NavLinkItem {
  /** Tên file icon trong public/assets/images/layout/mobile-menu (không gồm đuôi). */
  icon: "home" | "fanpage" | "community" | "payment" | "support";
}

/** Menu trượt trên mobile (bản gốc: `.menu-m-list`). "Tin tức" dùng chung icon với CSKH như bản gốc. */
export const MOBILE_MENU_ITEMS: MobileMenuItem[] = [
  { label: "Trang chủ", href: HOME_PATH, icon: "home" },
  { label: "Tin tức", href: NEWS_LIST_PATH, icon: "support" },
  { label: "Fanpage", linkKey: "fbPageLink", icon: "fanpage" },
  { label: "Cộng đồng", linkKey: "fbGroupLink", icon: "community" },
  { label: "Nạp", linkKey: "pagePaymentUrl", icon: "payment" },
  { label: "CSKH", linkKey: "pageSupportUrl", icon: "support" },
];

/** Thanh điều hướng đỏ ở đáy section Xếp Hạng, chỉ desktop (bản gốc: `.p5-bottom-nav`). */
export const FOOTER_NAV_ITEMS: NavLinkItem[] = [
  { label: "Trang chủ", href: HOME_PATH },
  { label: "Fanpage", linkKey: "fbPageLink" },
  { label: "Cộng đồng", linkKey: "fbGroupLink" },
  { label: "Sự kiện", linkKey: "pageEventUrl" },
  { label: "Hỗ trợ", linkKey: "pageSupportUrl" },
];

export interface SectionNavItem {
  /** id của section đích. */
  sectionId: string;
  /** Nhãn 2 dòng. */
  labelLines: [string, string];
}

/** Điều hướng chấm tròn cố định bên trái, chỉ desktop (bản gốc: `.nav-page`). */
export const SECTION_NAV_ITEMS: SectionNavItem[] = [
  { sectionId: HOME_SECTIONS.announcement.id, labelLines: ["Bố Cáo", "Giang Hồ"] },
  { sectionId: HOME_SECTIONS.characters.id, labelLines: ["Giang Hồ", "Danh Tướng"] },
  { sectionId: HOME_SECTIONS.features.id, labelLines: ["Giang Hồ", "Đặc Sắc"] },
  { sectionId: HOME_SECTIONS.ranking.id, labelLines: ["Xếp Hạng", "Giang Hồ"] },
];
