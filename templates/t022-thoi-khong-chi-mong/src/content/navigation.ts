import type { SiteLinkKey } from "@/components/ui/SiteLink";
import { STATIC_LINKS } from "@/config/site.config";

/**
 * CONTENT/NAVIGATION — dữ liệu tĩnh của các menu.
 * Mỗi mục có đúng MỘT nguồn link:
 *   - `sectionKey`: cuộn tới section của trang chủ (ở trang khác thì về trang chủ rồi cuộn)
 *   - `linkKey`   : URL lấy từ API config (xem SiteLink)
 *   - `href`      : URL cố định
 */

export interface NavLinkItem {
  label: string;
  sectionKey?: "hero" | "ranking";
  linkKey?: SiteLinkKey;
  href?: string;
  /** Mở ở tab mới. */
  isExternal?: boolean;
}

export interface MobileMenuItem extends NavLinkItem {
  /** Tên file icon trong public/assets/images/common (icon-{icon}.png). */
  icon: "home" | "fanpage" | "community" | "payment" | "ranking" | "support";
}

/** Menu trượt từ trái trên mobile (bản gốc: `.menu-left-mobile .menu-list`). */
export const MOBILE_MENU_ITEMS: MobileMenuItem[] = [
  { label: "Trang Chủ", sectionKey: "hero", icon: "home" },
  { label: "Fanpage", linkKey: "fbPageLink", isExternal: true, icon: "fanpage" },
  { label: "Cộng Đồng", linkKey: "fbGroupLink", isExternal: true, icon: "community" },
  { label: "Nạp", href: STATIC_LINKS.payment, isExternal: true, icon: "payment" },
  { label: "Bảng Xếp Hạng", sectionKey: "ranking", icon: "ranking" },
  { label: "CSKH", linkKey: "pageSupportUrl", isExternal: true, icon: "support" },
];

/**
 * Nhóm link chữ trong side-menu nổi bên phải (bản gốc: `.right-menu .social-group`).
 * Mục cuối (Zalo) hiển thị bằng logo thay cho chữ.
 */
export const SIDE_MENU_LINKS: NavLinkItem[] = [
  { label: "Trang chủ", sectionKey: "hero" },
  { label: "Fanpage", linkKey: "fbPageLink", isExternal: true },
  { label: "Group", linkKey: "fbGroupLink", isExternal: true },
  { label: "Zalo", href: STATIC_LINKS.zalo, isExternal: true },
];
