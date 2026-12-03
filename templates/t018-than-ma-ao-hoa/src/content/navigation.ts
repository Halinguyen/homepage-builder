import type { SiteLinkKey } from "@/components/ui/SiteLink";

/**
 * CONTENT/NAVIGATION — dữ liệu tĩnh của thanh menu trên cùng và menu mobile.
 * Mỗi mục trỏ tới một trường URL trong API config (`linkKey`); riêng "Trang chủ"
 * không có link mà cuộn về đầu trang (xử lý bằng hook `useGoHome`).
 */

/** Biểu tượng của mục menu (ánh xạ sang react-icons trong TopNav). */
export type NavIconName = "home" | "facebook" | "community" | "gift" | "support";

export interface NavItem {
  label: string;
  icon: NavIconName;
  /** Vắng mặt = mục "Trang chủ". */
  linkKey?: SiteLinkKey;
  target: "_self" | "_blank";
}

/** Thanh menu trắng trên cùng (bản gốc: mảng `menu` trong SlideBarTop). */
export const TOP_NAV_ITEMS: NavItem[] = [
  { label: "Trang chủ", icon: "home", target: "_self" },
  { label: "Fanpage", icon: "facebook", linkKey: "fbPageLink", target: "_blank" },
  { label: "Cộng đồng", icon: "community", linkKey: "fbGroupLink", target: "_blank" },
  { label: "Sự Kiện", icon: "gift", linkKey: "pageEventUrl", target: "_self" },
  { label: "Hỗ trợ", icon: "support", linkKey: "pageSupportUrl", target: "_blank" },
];

export interface MobileMenuItem {
  label: string;
  /** Vắng mặt = link rỗng (mục "Sự kiện" của bản gốc chưa gắn link). */
  linkKey?: SiteLinkKey;
}

/** Menu toàn màn hình trên mobile (không gồm mục "Trang chủ" đứng đầu). */
export const MOBILE_MENU_ITEMS: MobileMenuItem[] = [
  { label: "Fanpage", linkKey: "fbPageLink" },
  { label: "Group", linkKey: "fbGroupLink" },
  { label: "Sự kiện" },
  { label: "Hỗ trợ", linkKey: "pageSupportUrl" },
];
