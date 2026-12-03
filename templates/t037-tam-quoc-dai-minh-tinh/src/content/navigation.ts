import { buildSectionAnchor, HOME_PATH } from "@/lib/urls";
import type { SiteLinkKey } from "@/components/ui/SiteLink";
import { SITE } from "@/config/site.config";

import type { MenuIconName } from "./mobile-menu-icons";

/**
 * CONTENT/NAVIGATION — dữ liệu tĩnh của menu mobile (bản gốc: `layout/HeaderHome.tsx`).
 * Mỗi mục có `href` (link cố định) HOẶC `linkKey` (URL lấy từ API config).
 */
export interface MobileMenuItem {
  label: string;
  icon: MenuIconName;
  /** Link cố định. */
  href?: string;
  /** Khoá URL trong API config (xem SiteLink). */
  linkKey?: SiteLinkKey;
  /** Đường dẫn mà khi đang ở đó mục này được tô màu vàng. */
  activePath?: string;
  /** Canh giữa icon với chữ theo chiều dọc (bản gốc chỉ mục "Nạp" có). */
  isIconCentered?: boolean;
}

export const MOBILE_MENU_ITEMS: MobileMenuItem[] = [
  { label: "Trang chủ", icon: "home", href: HOME_PATH, activePath: HOME_PATH },
  { label: "Fanpage", icon: "fanpage", linkKey: "fbPageLink" },
  { label: "Cộng đồng", icon: "community", linkKey: "fbGroupLink" },
  { label: "Nạp", icon: "payment", linkKey: "pagePaymentUrl", isIconCentered: true },
  // Bản gốc trỏ tới "/rank" (route không tồn tại); template đưa về section xếp hạng ở trang chủ.
  { label: "BXH", icon: "ranking", href: buildSectionAnchor("ranking", HOME_PATH) },
  { label: "CSKH", icon: "support", href: SITE.supportPhoneHref },
];
