"use client";

import { SiteLink, type SiteLinkKey } from "@/components/ui/SiteLink";
import { SITE } from "@/config/site.config";
import { useSiteImageProps } from "@/providers/SiteConfigProvider";

/**
 * LAYOUT/SideMenu — bảng nổi cố định bên phải, CHỈ desktop (bản gốc: `Float`).
 * Nằm NGOÀI sân khấu được scale nên mọi số đo là px thật của màn hình.
 *
 * Block: side-menu — ảnh QR tải game, nút App Store, Google Play, APK,
 * Group, Fanpage, Nạp tiền. Mọi link lấy từ API config.
 */

const ASSET_DIR = "/assets/images/layout/side-menu";

interface SideMenuButton {
  linkKey: SiteLinkKey;
  /** Tên file ảnh nút trong ASSET_DIR. */
  image: string;
  /** Class tỉ lệ khung hình của ảnh. */
  aspectClass: string;
}

const SIDE_MENU_BUTTONS: SideMenuButton[] = [
  { linkKey: "downloadIosLink", image: "btn-appstore.png", aspectClass: "aspect-[138/41]" },
  { linkKey: "downloadAndroidLink", image: "btn-googleplay.png", aspectClass: "aspect-[138/41]" },
  { linkKey: "downloadApkLink", image: "btn-apk.png", aspectClass: "aspect-[138/41]" },
  { linkKey: "fbGroupLink", image: "btn-group.png", aspectClass: "aspect-[136/42]" },
  { linkKey: "fbPageLink", image: "btn-fanpage.png", aspectClass: "aspect-[136/42]" },
  { linkKey: "pagePaymentUrl", image: "btn-payment.png", aspectClass: "aspect-[138/41]" },
];

const FALLBACK_QRCODE = "/assets/images/common/img-qrcode.png";

export function SideMenu() {
  const qrCode = useSiteImageProps("qrcodeImgLink", FALLBACK_QRCODE);

  return (
    <aside data-block="side-menu" className="fixed right-0 top-200 hidden pc:block">
      {/* Ảnh nền quyết định kích thước bảng */}
      <img
        className="object-contain aspect-[189/634]"
        width={189}
        height={634}
        src={`${ASSET_DIR}/bg-side-menu.png`}
        alt={SITE.name}
      />
      <div className="absolute top-28 left-0 right-0 flex justify-center items-center gap-x-10 flex-col gap-y-10">
        <img
          className="object-contain aspect-[125/124]"
          width={125}
          height={124}
          {...qrCode}
          alt={SITE.name}
        />
        {SIDE_MENU_BUTTONS.map((button) => (
          <SiteLink key={button.linkKey} linkKey={button.linkKey} target="_blank" rel="noopener noreferrer">
            {/* width/height giữ theo bản gốc; kích thước thật do aspect quyết định */}
            <img
              className={`object-contain ${button.aspectClass}`}
              width={125}
              height={124}
              src={`${ASSET_DIR}/${button.image}`}
              alt={SITE.name}
            />
          </SiteLink>
        ))}
      </div>
    </aside>
  );
}
