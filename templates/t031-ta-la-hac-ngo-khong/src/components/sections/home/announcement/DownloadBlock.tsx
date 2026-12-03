import { SiteLink } from "@/components/ui/SiteLink";

/**
 * BLOCK/announcement/DownloadBlock — thanh tải game (bản gốc: `.page2 .block1`).
 *
 * Element (trái sang phải): nút Chơi ngay (có vệt sáng), icon game,
 * cột 2 nút cửa hàng (App Store trên, Google Play dưới), nút tải APK.
 */

const ASSET_DIR = "/assets/images/home/announcement";
const IMAGE_CLASS = "block h-auto w-full";
const STORE_LINK_CLASS = "w-283 mb:w-190";

export function DownloadBlock() {
  return (
    <div
      data-block="download"
      style={{ backgroundImage: `url(${ASSET_DIR}/bg-download-bar.png)` }}
      className="mx-auto flex h-277 w-1338 items-center justify-center gap-10 bg-size-[100%_100%] bg-center bg-no-repeat mb:h-183 mb:w-890 mb:gap-15"
    >
      {/* Nút Chơi ngay: ảnh nền + chính ảnh đó phủ lên làm vệt sáng */}
      <SiteLink
        linkKey="linkH5"
        style={{ backgroundImage: `url(${ASSET_DIR}/btn-play-now.png)` }}
        className="w-352 bg-size-[100%] bg-no-repeat mb:w-240"
      >
        <img
          src={`${ASSET_DIR}/btn-play-now.png`}
          alt="Tải game"
          className={`${IMAGE_CLASS} shine-overlay animate-shine`}
        />
      </SiteLink>

      {/* Icon game */}
      <SiteLink linkKey="webDomain" className="h-220 w-220 mb:h-146 mb:w-146">
        <img
          src="/assets/images/common/icon-app.webp"
          alt="Icon Game"
          className={IMAGE_CLASS}
        />
      </SiteLink>

      {/* Cột nút cửa hàng */}
      <div>
        <SiteLink
          linkKey="downloadIosLink"
          target="_blank"
          rel="noopener noreferrer"
          className={`mb-10 ${STORE_LINK_CLASS}`}
        >
          <img src={`${ASSET_DIR}/btn-appstore.webp`} alt="Appstore" className={IMAGE_CLASS} />
        </SiteLink>
        <SiteLink
          linkKey="downloadAndroidLink"
          target="_blank"
          rel="noopener noreferrer"
          className={STORE_LINK_CLASS}
        >
          <img
            src={`${ASSET_DIR}/btn-googleplay.webp`}
            alt="Playstore"
            className={IMAGE_CLASS}
          />
        </SiteLink>
      </div>

      {/* Nút tải file APK */}
      <SiteLink
        linkKey="downloadApkLink"
        target="_blank"
        rel="noopener noreferrer"
        className="w-360 mb:w-242"
      >
        <img src={`${ASSET_DIR}/btn-apk.png`} alt="File APK" className={IMAGE_CLASS} />
      </SiteLink>
    </div>
  );
}
