import { NavAnchor } from "@/components/ui/NavAnchor";
import { FOOTER_NAV_ITEMS } from "@/content/navigation";

/**
 * LAYOUT/FooterNav — thanh điều hướng đỏ cuối trang, CHỈ desktop
 * (bản gốc: `footer .menu-bottom`). Nằm trong SiteFooter, phía trên footer Vplay.
 *
 * Block: footer-nav. Dữ liệu: FOOTER_NAV_ITEMS (src/content/navigation.ts).
 */
export function FooterNav() {
  return (
    <div data-block="footer-nav" className="h-45 bg-[#7e0001] lh-45 mb:hidden">
      <ul className="flex h-full justify-center gap-40">
        {FOOTER_NAV_ITEMS.map((item) => (
          <li key={item.label}>
            <NavAnchor item={item} className="text-white hover:text-[#f1c608]">
              {item.label}
            </NavAnchor>
          </li>
        ))}
      </ul>
    </div>
  );
}
