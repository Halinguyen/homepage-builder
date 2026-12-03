import { SiteLink, type SiteLinkKey } from "@/components/ui/SiteLink";

/**
 * BLOCK/announcement/QuickLinksBlock — hàng 4 nút truy cập nhanh
 * (bản gốc: `news/NewsActionButtons.tsx`): Nạp, Fanpage, Giftcode, CSKH.
 *
 * Hai biến thể dùng 2 bộ ảnh khác nhau:
 *   - desktop: một hàng ngang, nằm dưới khối tin
 *   - mobile : tự xuống dòng, nằm trên khối tin (ảnh có hậu tố --mb)
 */

interface QuickLink {
  linkKey: SiteLinkKey;
  /** Tên file ảnh (không gồm hậu tố --mb và đuôi). */
  image: string;
  alt: string;
}

const ASSET_DIR = "/assets/images/home/announcement";

const QUICK_LINKS: QuickLink[] = [
  { linkKey: "pagePaymentUrl", image: "btn-payment", alt: "Nạp" },
  { linkKey: "fbPageLink", image: "btn-fanpage", alt: "Fanpage" },
  { linkKey: "pageGiftcodeUrl", image: "btn-giftcode", alt: "Giftcode" },
  { linkKey: "pageSupportUrl", image: "btn-support", alt: "CSKH" },
];

export function QuickLinksBlock({ variant }: { variant: "desktop" | "mobile" }) {
  const isDesktop = variant === "desktop";
  const containerClass = isDesktop
    ? "relative flex items-center gap-48"
    : "flex flex-wrap items-center justify-center gap-x-12 gap-y-16";
  const imageClass = isDesktop
    ? "aspect-311/171 min-w-325 object-contain"
    : "aspect-311/171 w-full object-contain";
  const imageSuffix = isDesktop ? "" : "--mb";

  return (
    <div data-block="quick-links" className={containerClass}>
      {QUICK_LINKS.map((link) => (
        <SiteLink
          key={link.linkKey}
          linkKey={link.linkKey}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block transition-transform duration-200 hover:scale-110"
        >
          <img
            className={imageClass}
            src={`${ASSET_DIR}/${link.image}${imageSuffix}.webp`}
            alt={link.alt}
            loading="lazy"
          />
        </SiteLink>
      ))}
    </div>
  );
}
