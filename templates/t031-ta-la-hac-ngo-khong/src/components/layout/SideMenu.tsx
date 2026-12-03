"use client";

import { SiteLink } from "@/components/ui/SiteLink";
import { apiImageAttrs } from "@/lib/api-marker";
import { toSafeUrl } from "@/lib/urls";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * LAYOUT/SideMenu — bảng nổi cố định bên phải, CHỈ desktop, có ở MỌI trang.
 * Bản gốc: `.side-menu` trong section AfterWrapper của từng view.
 *
 * Element (từ trên xuống): icon game, nút Chơi ngay (có vệt sáng), nút Nạp thẻ,
 * nút App Store / Google Play / APK, link Fanpage / Group, ảnh QR (URL từ API config).
 */

const ASSET_DIR = "/assets/images/layout/side-menu";
/** Ảnh QR hiển thị trước khi API config trả về `qrcodeImgLink`. */
const FALLBACK_QRCODE = `${ASSET_DIR}/img-qrcode.webp`;

const IMAGE_CLASS = "block h-auto w-full";
const DOWNLOAD_LINK_CLASS = "w-203";
const TEXT_LINK_CLASS =
  "font-league-only fs-34 tracking-[0.5px] text-[#fff6da] uppercase [-webkit-text-stroke:1px_#000]";

export function SideMenu() {
  const config = useSiteConfig();

  return (
    <aside
      data-block="side-menu"
      style={{ backgroundImage: `url(${ASSET_DIR}/bg-side-menu.webp)` }}
      className="fixed top-1/2 right-0 z-1000 h-663 w-183 -translate-y-[40%] bg-cover bg-center bg-no-repeat mb:hidden"
    >
      <div className="flex h-full flex-col items-center">
        {/* Icon game nhô lên trên khung */}
        <SiteLink
          linkKey="webDomain"
          title="Icon Game"
          className="mx-auto -mt-92 w-135"
        >
          <img
            src="/assets/images/common/icon-app.webp"
            alt="Icon Game"
            className={IMAGE_CLASS}
          />
        </SiteLink>

        {/* Nút Chơi ngay: ảnh nền + chính ảnh đó phủ lên làm vệt sáng */}
        <SiteLink
          linkKey="linkH5"
          style={{ backgroundImage: `url(${ASSET_DIR}/btn-play-now.webp)` }}
          className="-mt-10 w-195 bg-contain bg-no-repeat"
        >
          <img
            src={`${ASSET_DIR}/btn-play-now.webp`}
            alt="Chơi ngay"
            className={`${IMAGE_CLASS} shine-overlay animate-shine`}
          />
        </SiteLink>

        {/* Nhóm nút: nạp thẻ + tải game */}
        <div>
          <SiteLink linkKey="pagePaymentUrl" title="Nạp thẻ" className="-mt-10">
            <img src={`${ASSET_DIR}/btn-payment.webp`} alt="Nạp thẻ" className={IMAGE_CLASS} />
          </SiteLink>
          <SiteLink
            linkKey="downloadIosLink"
            title="Apple Store"
            className={DOWNLOAD_LINK_CLASS}
          >
            <img
              src={`${ASSET_DIR}/btn-appstore.webp`}
              alt="Apple Store"
              className={IMAGE_CLASS}
            />
          </SiteLink>
          <SiteLink
            linkKey="downloadAndroidLink"
            title="Google Play"
            className={DOWNLOAD_LINK_CLASS}
          >
            <img
              src={`${ASSET_DIR}/btn-googleplay.webp`}
              alt="Google Play"
              className={IMAGE_CLASS}
            />
          </SiteLink>
          <SiteLink
            linkKey="downloadApkLink"
            title="File APK"
            className={DOWNLOAD_LINK_CLASS}
          >
            <img src={`${ASSET_DIR}/btn-apk.webp`} alt="File APK" className={IMAGE_CLASS} />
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

        {/* Ảnh QR (bản gốc khai báo ảnh khung `bg-qrcode.png` nhưng file không tồn tại) */}
        <div title="Qrcode" className="h-164 w-163 px-17 py-18">
          <img
            {...apiImageAttrs("hub:config", Boolean(config?.qrcodeImgLink))}
            src={config?.qrcodeImgLink ? toSafeUrl(config.qrcodeImgLink) : FALLBACK_QRCODE}
            alt="Qrcode"
            className="block h-auto w-134 max-w-none"
          />
        </div>
      </div>
    </aside>
  );
}
