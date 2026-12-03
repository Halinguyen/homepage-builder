import type { SiteLinkKey } from "@/components/ui/SiteLink";
import { STATIC_LINKS } from "@/config/site.config";
import { buildSectionAnchor, HOME_PATH, NEWS_LIST_PATH } from "@/lib/urls";

import { HOME_SECTIONS } from "./sections";

/**
 * CONTENT/NAVIGATION — dữ liệu tĩnh của các menu.
 * Mỗi mục có `href` (link cố định) HOẶC `linkKey` (URL lấy từ API config).
 */

export interface NavLinkItem {
  label: string;
  /** Link cố định (nội bộ hoặc ngoài). */
  href?: string;
  /** Khoá URL trong API config (xem SiteLink). */
  linkKey?: SiteLinkKey;
  /** Mở tab mới (bản gốc đặt target="_blank" cho hầu hết mục). */
  isNewTab?: boolean;
}

export interface MobileMenuItem extends NavLinkItem {
  /** Tên file icon trong public/assets/images/layout/mobile-menu (không gồm tiền tố/đuôi). */
  icon: "home" | "news" | "fanpage" | "community" | "payment" | "ranking" | "support";
}

/** Menu trượt trên mobile (bản gốc: `.menu-right-mobile .menu-list`). */
export const MOBILE_MENU_ITEMS: MobileMenuItem[] = [
  { label: "Trang Chủ", href: HOME_PATH, icon: "home", isNewTab: true },
  { label: "Tin tức - Sự kiện", href: NEWS_LIST_PATH, icon: "news", isNewTab: true },
  { label: "Fanpage", linkKey: "fbPageLink", icon: "fanpage", isNewTab: true },
  { label: "Cộng Đồng", linkKey: "fbGroupLink", icon: "community", isNewTab: true },
  { label: "Nạp", href: STATIC_LINKS.payment, icon: "payment", isNewTab: true },
  { label: "Bảng Xếp Hạng", href: buildSectionAnchor("ranking", HOME_PATH), icon: "ranking" },
  { label: "CSKH", href: STATIC_LINKS.support, icon: "support", isNewTab: true },
];

/** Thanh điều hướng đỏ trên footer, chỉ desktop (bản gốc: `footer .menu-bottom`). */
export const FOOTER_NAV_ITEMS: NavLinkItem[] = [
  { label: "Trang chủ", href: HOME_PATH, isNewTab: true },
  { label: "Fanpage", linkKey: "fbPageLink", isNewTab: true },
  { label: "Cộng đồng", linkKey: "fbGroupLink", isNewTab: true },
  { label: "Sự kiện", href: NEWS_LIST_PATH, isNewTab: true },
  { label: "Hỗ trợ", href: STATIC_LINKS.support, isNewTab: true },
];

export interface SectionNavItem {
  /** id của section đích. */
  sectionId: string;
  label: string;
}

/** Điều hướng "kim cương" cố định bên trái, chỉ desktop (bản gốc: `nav.side-menu`). */
export const SECTION_NAV_ITEMS: SectionNavItem[] = [
  { sectionId: HOME_SECTIONS.hero.id, label: "Trang Chủ" },
  { sectionId: HOME_SECTIONS.announcement.id, label: "Tin tức Sự kiện" },
  { sectionId: HOME_SECTIONS.characters.id, label: "MêTa Tướng" },
  { sectionId: HOME_SECTIONS.features.id, label: "MêTa Đặc Sắc" },
  { sectionId: HOME_SECTIONS.ranking.id, label: "Bảng Xếp Hạng" },
];
