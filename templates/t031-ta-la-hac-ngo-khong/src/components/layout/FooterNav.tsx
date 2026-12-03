import { NavAnchor } from "@/components/ui/NavAnchor";
import { FOOTER_NAV_ITEMS } from "@/content/navigation";

/**
 * LAYOUT/FooterNav — thanh điều hướng đỏ dán đáy section cuối của mỗi trang,
 * CHỈ desktop (bản gốc: `.p5-bottom-nav`). Mục đầu tiên (Trang chủ) luôn sáng.
 * Cỡ chữ cố định 14px theo bản gốc, không co giãn.
 */
export function FooterNav() {
  return (
    <div
      data-block="footer-nav"
      className="absolute bottom-0 z-10 w-full bg-[#7b0a0a] py-12.5 mb:hidden"
    >
      <div className="mx-auto flex max-w-1300 items-center justify-center gap-45">
        {FOOTER_NAV_ITEMS.map((item, index) => (
          <NavAnchor
            key={item.label}
            item={item}
            className={`text-[14px] font-medium capitalize hover:[transform:translateY(-2px)] hover:text-gold ${
              index === 0 ? "text-gold" : "text-white"
            }`}
          >
            {item.label}
          </NavAnchor>
        ))}
      </div>
    </div>
  );
}
