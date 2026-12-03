import { SiteLink, type SiteLinkKey } from "@/components/ui/SiteLink";

/**
 * BLOCK/announcement/QuickLinksBlock — hàng 4 nút truy cập nhanh (bản gốc: `.page2 .block3`).
 * Mỗi nút là một ảnh, mở link từ API config ở tab mới.
 */

interface QuickLink {
  linkKey: SiteLinkKey;
  /** Tên file ảnh nút trong public/assets/images/home/announcement. */
  image: string;
  alt: string;
}

const ASSET_DIR = "/assets/images/home/announcement";

const QUICK_LINKS: QuickLink[] = [
  { linkKey: "pagePaymentUrl", image: "btn-payment.png", alt: "Nạp tiền" },
  { linkKey: "pageGiftcodeUrl", image: "btn-giftcode.png", alt: "Giftcode" },
  { linkKey: "fbPageLink", image: "btn-fanpage.png", alt: "Fanpage" },
  { linkKey: "pageSupportUrl", image: "btn-support.png", alt: "CSKH" },
];

export function QuickLinksBlock() {
  return (
    <div
      data-block="quick-links"
      className="mt-115 flex w-full justify-center gap-10 mb:mt-155"
    >
      {QUICK_LINKS.map((link) => (
        <SiteLink
          key={link.linkKey}
          linkKey={link.linkKey}
          target="_blank"
          rel="noopener noreferrer"
          className="h-115 w-311 mb:h-81 mb:w-241"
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
