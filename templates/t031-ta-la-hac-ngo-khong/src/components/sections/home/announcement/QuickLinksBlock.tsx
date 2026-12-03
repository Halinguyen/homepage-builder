import { SiteLink, type SiteLinkKey } from "@/components/ui/SiteLink";

/**
 * BLOCK/announcement/QuickLinksBlock — hàng 4 nút truy cập nhanh (bản gốc: `.page2 .block3`).
 * Mỗi nút là một ảnh, mở link từ API config ở tab mới.
 * Nút đầu (Nạp tiền) to hơn và nhô lên trên 3 nút còn lại.
 */

interface QuickLink {
  linkKey: SiteLinkKey;
  /** Tên file ảnh nút trong public/assets/images/home/announcement. */
  image: string;
  alt: string;
  /** Nút nổi bật (to hơn). */
  isFeatured?: boolean;
}

const ASSET_DIR = "/assets/images/home/announcement";

const QUICK_LINKS: QuickLink[] = [
  { linkKey: "pagePaymentUrl", image: "btn-payment.png", alt: "Nạp thẻ", isFeatured: true },
  { linkKey: "pageGiftcodeUrl", image: "btn-giftcode.png", alt: "Giftcode" },
  { linkKey: "fbPageLink", image: "btn-fanpage.png", alt: "Fanpage" },
  { linkKey: "pageSupportUrl", image: "btn-support.png", alt: "CSKH" },
];

const DEFAULT_SIZE_CLASS = "h-103 w-301 mb:h-81 mb:w-241";
/** Nút nổi bật: bản gốc không ghi đè ở mobile nên giữ nguyên giá trị vw của desktop. */
const FEATURED_SIZE_CLASS =
  "-mt-30 h-182 w-397 mb:mt-[-1.5625vw] mb:h-[9.4791666667vw] mb:w-[20.6770833333vw]";

export function QuickLinksBlock() {
  return (
    <div
      data-block="quick-links"
      className="mt-70 flex w-full items-center justify-center gap-10 mb:mt-0"
    >
      {QUICK_LINKS.map((link) => (
        <SiteLink
          key={link.linkKey}
          linkKey={link.linkKey}
          target="_blank"
          rel="noopener noreferrer"
          className={link.isFeatured ? FEATURED_SIZE_CLASS : DEFAULT_SIZE_CLASS}
        >
          <img
            src={`${ASSET_DIR}/${link.image}`}
            alt={link.alt}
            className="block h-auto w-full"
          />
        </SiteLink>
      ))}
    </div>
  );
}
