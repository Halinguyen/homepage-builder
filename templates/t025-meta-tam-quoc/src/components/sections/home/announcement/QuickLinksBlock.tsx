import { SiteLink } from "@/components/ui/SiteLink";
import { STATIC_LINKS } from "@/config/site.config";

/**
 * BLOCK/announcement/QuickLinksBlock — hàng 4 nút truy cập nhanh (bản gốc: `.list-btn-event`).
 *
 * Mỗi nút: nền ảnh + icon (lắc nhẹ liên tục) + chữ. Nút ĐẦU TIÊN (Nạp thẻ) mặc định
 * dùng nền "nổi bật"; rê chuột thì nút đổi sang nền còn lại (nút thường -> nổi bật,
 * nút đầu -> thường). Desktop xếp 1 hàng, mobile xếp 2 x 2.
 * Fanpage lấy link từ API config, 3 nút còn lại dùng link cố định.
 */

const ASSET_DIR = "/assets/images/home/announcement";
const BG_NORMAL = "bg-[url(/assets/images/home/announcement/bg-btn-quick.png)]";
const BG_ACTIVE = "bg-[url(/assets/images/home/announcement/bg-btn-quick-active.png)]";
const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" } as const;

const LINK_BASE_CLASS =
  "fs-40 flex h-full w-full items-center justify-center gap-5 bg-cover bg-center bg-no-repeat pt-11 pb-17 text-center font-lac-long-quan font-medium capitalize " +
  "transition-all duration-300 ease-[ease] hover:scale-105 hover:brightness-120 " +
  // Mobile: bản gốc không ghi đè padding nên giữ giá trị vw của desktop
  "mb:lh-86 mb:pt-[0.5729166667vw] mb:pb-[0.8854166667vw]";

/** Nút thường: chữ đỏ, rê chuột chuyển nền nổi bật + chữ vàng. */
const LINK_NORMAL_CLASS =
  `${BG_NORMAL} text-crimson hover:bg-[url(/assets/images/home/announcement/bg-btn-quick-active.png)] hover:text-gold`;
/** Nút đầu tiên: ngược lại. */
const LINK_FEATURED_CLASS =
  `${BG_ACTIVE} text-gold hover:bg-[url(/assets/images/home/announcement/bg-btn-quick.png)] hover:text-crimson`;

interface QuickLink {
  label: string;
  /** Tên file icon trong public/assets/images/home/announcement. */
  icon: string;
  iconAlt: string;
  /** Link cố định; bỏ trống nếu dùng link từ API config (fanpage). */
  href?: string;
}

const QUICK_LINKS: QuickLink[] = [
  { label: "Nạp thẻ", icon: "icon-payment.png", iconAlt: "icon charge", href: STATIC_LINKS.payment },
  { label: "Giftcode", icon: "icon-giftcode.png", iconAlt: "icon giftcode", href: STATIC_LINKS.giftcode },
  { label: "Fanpage", icon: "icon-fanpage.png", iconAlt: "icon fb" },
  { label: "CSKH", icon: "icon-support.png", iconAlt: "icon phone", href: STATIC_LINKS.support },
];

export function QuickLinksBlock() {
  return (
    <ul
      data-block="quick-links"
      className="relative z-2 flex w-full items-center justify-center gap-10 mb:flex-row mb:flex-wrap mb:gap-x-0 mb:gap-y-5"
    >
      {QUICK_LINKS.map((link, index) => {
        const className = `${LINK_BASE_CLASS} ${index === 0 ? LINK_FEATURED_CLASS : LINK_NORMAL_CLASS}`;
        const content = (
          <>
            <span className="-mb-3 block h-83 w-86 animate-logo-text-skew mb:mb-[-0.15625vw]">
              <img
                src={`${ASSET_DIR}/${link.icon}`}
                alt={link.iconAlt}
                className="block h-auto w-full"
              />
            </span>
            {link.label}
          </>
        );
        return (
          <li key={link.label} className="h-130 w-318">
            {link.href ? (
              <a href={link.href} title={link.label} {...NEW_TAB} className={className}>
                {content}
              </a>
            ) : (
              <SiteLink linkKey="fbPageLink" title={link.label} {...NEW_TAB} className={className}>
                {content}
              </SiteLink>
            )}
          </li>
        );
      })}
    </ul>
  );
}
