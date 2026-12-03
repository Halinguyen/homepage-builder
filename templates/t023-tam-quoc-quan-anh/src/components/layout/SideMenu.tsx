"use client";

import { SiteLink, type SiteLinkKey } from "@/components/ui/SiteLink";
import { SITE } from "@/config/site.config";
import { toSafeUrl } from "@/lib/urls";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * LAYOUT/SideMenu — bảng mạng xã hội nổi cố định bên trái, chỉ hiện từ 769px
 * (bản gốc: `layout/Float.tsx`). Nằm NGOÀI khung co giãn; tự thu nhỏ theo
 * mốc màn hình: 65% (pc, từ 769px), 85% (nav-full, từ 1024px trở lên).
 *
 * Element (từ trên xuống): Facebook, Group, YouTube, TikTok, và vùng bấm
 * trong suốt phủ lên hình "Hỗ trợ" in sẵn trên ảnh nền.
 */

const ASSET_DIR = "/assets/images/layout/side-menu";
const ICON_CLASS = "object-contain aspect-[105/105]";

interface SocialLink {
  name: string;
  icon: string;
  /** URL lấy từ API config... */
  linkKey?: SiteLinkKey;
  /** ...hoặc URL cố định. */
  href?: string;
  className?: string;
}

const SOCIAL_LINKS: SocialLink[] = [
  { name: "Facebook", icon: "icon-facebook.png", linkKey: "fbPageLink", className: "mt-4" },
  { name: "Group", icon: "icon-group.png", linkKey: "fbGroupLink", className: "mt-4" },
  { name: "YouTube", icon: "icon-youtube.png", href: SITE.youtubeChannelUrl, className: "mt-4" },
  { name: "TikTok", icon: "icon-tiktok.png", linkKey: "linkTiktok" },
];

export function SideMenu() {
  const config = useSiteConfig();

  /** Mở trang hỗ trợ; chưa cấu hình thì báo "coming soon" như bản gốc. */
  const handleSupportClick = () => {
    const supportUrl = toSafeUrl(config?.pageSupportUrl);
    if (supportUrl === "#") {
      window.alert("coming soon");
      return;
    }
    window.open(supportUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section
      data-block="side-menu"
      className="fixed top-[62%] left-0 -translate-y-1/2 z-20 pc:block hidden nav-full:scale-[.85] pc:scale-[.65] origin-top-left"
    >
      <div className="relative w-max">
        <img
          className="relative z-20 object-contain aspect-[267/680]"
          src={`${ASSET_DIR}/bg-side-menu.png`}
          width={267}
          height={680}
          alt=""
        />
        <div className="absolute top-56 left-51 w-[62%] z-20 h-full flex flex-col items-center gap-y-8">
          {SOCIAL_LINKS.map((link) => (
            <SiteLink
              key={link.name}
              linkKey={link.linkKey}
              href={link.href}
              className={link.className}
            >
              <img className={ICON_CLASS} src={`${ASSET_DIR}/${link.icon}`} alt={link.name} />
            </SiteLink>
          ))}
        </div>
        {/* Vùng bấm "Hỗ trợ" */}
        <div
          role="button"
          aria-label="Hỗ trợ"
          className="absolute top-416 left-51 z-20 flex flex-col items-center w-156 h-160 gap-y-8 bg-transparent cursor-pointer"
          onClick={handleSupportClick}
        ></div>
      </div>
    </section>
  );
}
