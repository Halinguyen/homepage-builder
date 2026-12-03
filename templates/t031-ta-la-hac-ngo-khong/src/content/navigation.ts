import type { SiteLinkKey } from "@/components/ui/SiteLink";
import { NEWS_LIST_PATH } from "@/lib/urls";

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
  icon: "home" | "news" | "fanpage" | "community" | "payment" | "support";
}

/** Menu trượt trên mobile (bản gốc: `_MenuMobile.cshtml`). */
export const MOBILE_MENU_ITEMS: MobileMenuItem[] = [
  { label: "Trang chủ", href: "/", icon: "home" },
  { label: "Tin Tức", href: NEWS_LIST_PATH, icon: "news" },
  { label: "Fanpage", linkKey: "fbPageLink", icon: "fanpage" },
  { label: "Cộng đồng", linkKey: "fbGroupLink", icon: "community" },
  { label: "Nạp", linkKey: "pagePaymentUrl", icon: "payment" },
  { label: "CSKH", linkKey: "pageSupportUrl", icon: "support" },
];

/** Thanh điều hướng đỏ ở đáy trang, chỉ desktop (bản gốc: `.p5-bottom-nav`). Mục đầu là "#" như bản gốc. */
export const FOOTER_NAV_ITEMS: NavLinkItem[] = [
  { label: "Trang chủ", href: "#" },
  { label: "Official Fanpage Facebook", linkKey: "fbPageLink" },
  { label: "Cộng đồng", linkKey: "fbGroupLink" },
  { label: "Sự kiện", linkKey: "pageEventUrl" },
  { label: "Hỗ trợ", linkKey: "pageSupportUrl" },
];

export interface HeroSocialButton {
  /** Tên file ảnh nút trong public/assets/images/home/hero (không gồm đuôi). */
  image: string;
  alt: string;
  linkKey: SiteLinkKey;
}

/**
 * Hàng nút mạng xã hội ở hero, chỉ desktop (bản gốc: `.buttons-socials`).
 * Nút đầu tiên (Trang chủ) được xử lý riêng trong HeroSection.
 */
export const HERO_SOCIAL_BUTTONS: HeroSocialButton[] = [
  { image: "btn-social-payment", alt: "Charge", linkKey: "pagePaymentUrl" },
  { image: "btn-social-fanpage", alt: "Fanpage", linkKey: "fbPageLink" },
  { image: "btn-social-tiktok", alt: "Tiktok", linkKey: "tiktokLink" },
  { image: "btn-social-community", alt: "Community", linkKey: "fbGroupLink" },
];

export interface SectionNavItem {
  /** id của section đích. */
  sectionId: string;
  label: string;
}

/** Điều hướng chấm tròn cố định bên trái, chỉ desktop, chỉ trang chủ (bản gốc: `.nav-page`). */
export const SECTION_NAV_ITEMS: SectionNavItem[] = [
  { sectionId: HOME_SECTIONS.hero.id, label: "Trang chủ" },
  { sectionId: HOME_SECTIONS.announcement.id, label: "Tin Tức" },
  { sectionId: HOME_SECTIONS.characters.id, label: "Môn Phái" },
  { sectionId: HOME_SECTIONS.features.id, label: "Tính Năng" },
  { sectionId: HOME_SECTIONS.ranking.id, label: "Bảng Xếp Hạng" },
];
