"use client";

import { SiteLink } from "@/components/ui/SiteLink";
import { apiImageAttrs } from "@/lib/api-marker";
import { toSafeUrl } from "@/lib/urls";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * LAYOUT/SideMenu — bảng nổi cố định bên phải, CHỈ desktop, CHỈ trang chủ.
 * Bản gốc: `Pages/Shared/_SideMenu.cshtml` (`.side-menu`).
 *
 * Element (từ trên xuống): icon game, nút Nạp thẻ, nút App Store,
 * nút Google Play, link Fanpage / Group, ảnh QR tải game (URL từ API config).
 */

const ASSET_DIR = "/assets/images/layout/side-menu";
/** Ảnh QR hiển thị trước khi API config trả về `qrcodeImgLink`. */
const FALLBACK_QRCODE = `${ASSET_DIR}/img-qrcode.jpg`;

const TEXT_LINK_CLASS =
  "font-league-only fs-34 tracking-[0.5px] text-[#fff6da] uppercase [-webkit-text-stroke:1px_#000]";

export function SideMenu() {
  const config = useSiteConfig();

  return (
    <aside
      data-block="side-menu"
      style={{ backgroundImage: `url(${ASSET_DIR}/bg-side-menu.png)` }}
      className="fixed top-1/2 right-0 z-1000 h-496 w-316 -translate-y-[47%] bg-cover bg-center bg-no-repeat pl-37 mb:hidden"
    >
      <div className="flex h-full flex-col items-center">
        {/* Icon game nhô lên trên khung */}
        <a href="#" title="Icon Game" className="-mt-130 ml-35 w-179">
          <img
            src="/assets/images/common/icon-app.png"
            alt="Icon Game"
            className="block h-auto w-full"
          />
        </a>

        {/* Nhóm nút: nạp thẻ + tải game */}
        <div>
          <SiteLink linkKey="pagePaymentUrl" title="Nạp thẻ">
            <img
              src={`${ASSET_DIR}/btn-payment.png`}
              alt="Nạp thẻ"
              className="block h-auto w-full"
            />
          </SiteLink>
          <SiteLink linkKey="downloadIosLink" title="Apple Store" className="-mt-7 w-286">
            <img
              src={`${ASSET_DIR}/btn-appstore.png`}
              alt="Apple Store"
              className="block h-auto w-full"
            />
          </SiteLink>
          <SiteLink
            linkKey="downloadAndroidLink"
            title="Google Play"
            className="-mt-7 w-286"
          >
            <img
              src={`${ASSET_DIR}/btn-googleplay.png`}
              alt="Google Play"
              className="block h-auto w-full"
            />
          </SiteLink>
        </div>

        {/* Link chữ: Fanpage / Group */}
        <div className="pl-15 text-center">
          <SiteLink linkKey="fbPageLink" title="Fanpage" className={TEXT_LINK_CLASS}>
            Fanpage
          </SiteLink>
          <SiteLink linkKey="fbGroupLink" title="Group" className={TEXT_LINK_CLASS}>
            Group
          </SiteLink>
        </div>

        {/* Ảnh QR trong khung */}
        <div
          title="Qrcode"
          style={{ backgroundImage: `url(${ASSET_DIR}/frame-qrcode.png)` }}
          className="-mt-5 ml-15 h-187 w-185 bg-cover bg-center bg-no-repeat px-17 py-18"
        >
          <img
            {...apiImageAttrs("hub:config", Boolean(config?.qrcodeImgLink))}
            src={config?.qrcodeImgLink ? toSafeUrl(config.qrcodeImgLink) : FALLBACK_QRCODE}
            alt="Qrcode"
            // max-w-none: ảnh QR rộng hơn phần lòng khung một chút, đúng như bản gốc.
            className="block h-auto w-154 max-w-none"
          />
        </div>
      </div>
    </aside>
  );
}
