import { SiteLink, type SiteLinkKey } from "@/components/ui/SiteLink";
import { STATIC_LINKS } from "@/config/site.config";

/**
 * BLOCK/announcement/QuickLinksBlock — hàng 4 nút truy cập nhanh (bản gốc: `.list-btn-event`).
 * Mỗi nút gồm icon + chữ trên nền ảnh. Nút đầu tiên (Nạp thẻ) dùng nền sáng, chữ tím
 * và icon lớn hơn.
 *
 * Desktop: nằm dưới 3 khối, kéo lên chồng 70px. Mobile: đưa lên đầu section, 2 nút mỗi hàng.
 */

interface QuickLink {
  label: string;
  /** Đường dẫn icon. */
  icon: string;
  /** URL cố định (gắn cứng trong bản gốc). */
  href?: string;
  /** Hoặc URL lấy từ API config. */
  linkKey?: SiteLinkKey;
  /** Mở ở tab mới. */
  isExternal?: boolean;
}

const QUICK_LINKS: QuickLink[] = [
  {
    label: "Nạp thẻ",
    icon: "/assets/images/home/announcement/icon-payment.png",
    href: STATIC_LINKS.payment,
  },
  {
    label: "Giftcode",
    icon: "/assets/images/home/announcement/icon-giftcode.png",
    href: STATIC_LINKS.giftcode,
    isExternal: true,
  },
  {
    label: "Fanpage",
    icon: "/assets/images/common/icon-fanpage.png",
    linkKey: "fbPageLink",
  },
  {
    label: "CSKH",
    icon: "/assets/images/home/announcement/icon-support.png",
    linkKey: "pageSupportUrl",
  },
];

const BUTTON_BASE_CLASS =
  "fs-26 flex items-center justify-center gap-5 bg-center bg-no-repeat text-center leading-[calc(var(--spacing)*86)] font-medium capitalize transition-all duration-300 ease-[ease] hover:brightness-120 hover:[transform:scale(1.05)]";
/** Nút thường: nền tối, chữ trắng. */
const BUTTON_DEFAULT_CLASS =
  "h-106 w-320 bg-[url(/assets/images/home/announcement/bg-btn-event.png)] bg-cover text-white mb:h-110 mb:w-350";
/** Nút đầu tiên: nền sáng, chữ tím. */
const BUTTON_PRIMARY_CLASS =
  "h-92 w-302 bg-[url(/assets/images/common/bg-btn-light.png)] bg-size-[100%_100%] text-indigo mb:h-107 mb:w-360";

export function QuickLinksBlock() {
  return (
    <ul
      data-block="quick-links"
      className="relative z-2 -mt-70 flex w-full items-center justify-center gap-30 mb:absolute mb:top-0 mb:left-1/2 mb:mt-0 mb:flex-row mb:flex-wrap mb:gap-20 mb:[transform:translate(-50%)]"
    >
      {QUICK_LINKS.map((link, index) => {
        const isPrimary = index === 0;
        const className = `${BUTTON_BASE_CLASS} ${
          isPrimary ? BUTTON_PRIMARY_CLASS : BUTTON_DEFAULT_CLASS
        }`;
        const content = (
          <>
            <span className={`block ${isPrimary ? "h-65 w-68" : "h-42 w-42"}`}>
              <img src={link.icon} alt="" className="block h-auto w-full" />
            </span>
            {link.label}
          </>
        );
        const externalProps = link.isExternal
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {};

        return (
          <li key={link.label}>
            {link.linkKey ? (
              <SiteLink linkKey={link.linkKey} title={link.label} className={className}>
                {content}
              </SiteLink>
            ) : (
              <a href={link.href} title={link.label} className={className} {...externalProps}>
                {content}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
