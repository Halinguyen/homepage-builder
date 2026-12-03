import { SiteLink } from "@/components/ui/SiteLink";

/**
 * BLOCK/announcement/DownloadBlock — thanh tải game (bản gốc: `.page2 .block1`).
 *
 * Element (trái sang phải): nút Chơi ngay, icon game trong khung,
 * cột 2 nút cửa hàng (App Store trên, Google Play dưới), nút tải APK.
 * Các phần tử chồng mép nhau bằng margin âm theo thiết kế.
 */

const ASSET_DIR = "/assets/images/home/announcement";
const IMAGE_CLASS = "block h-auto w-full";

export function DownloadBlock() {
  return (
    <div
      data-block="download"
      style={{ backgroundImage: `url(${ASSET_DIR}/bg-download-bar.png)` }}
      className="mx-auto flex h-198 w-1214 items-center justify-center bg-cover bg-center bg-no-repeat mb:h-165 mb:w-996"
    >
      {/* Nút Chơi ngay */}
      <SiteLink
        linkKey="linkPlayGame"
        className="-mt-27 -ml-65 w-472 mb:-mt-22 mb:-ml-55 mb:w-425"
      >
        <img src={`${ASSET_DIR}/btn-play-now.png`} alt="Tải game" className={IMAGE_CLASS} />
      </SiteLink>

      {/* Icon game trong khung trang trí */}
      <a
        href="#"
        style={{ backgroundImage: `url(${ASSET_DIR}/frame-icon-app.png)` }}
        className="-ml-66 flex h-231 w-222 items-center justify-center bg-cover bg-center bg-no-repeat mb:-ml-45 mb:h-201 mb:w-201"
      >
        <img
          src={`${ASSET_DIR}/icon-app-large.png`}
          alt="Icon Game"
          className="block h-auto w-165 mb:w-145"
        />
      </a>

      {/* Cột nút cửa hàng */}
      <div>
        <SiteLink
          linkKey="downloadIosLink"
          target="_blank"
          rel="noopener noreferrer"
          className="w-376 mb:w-308"
        >
          <img src={`${ASSET_DIR}/btn-appstore.png`} alt="Appstore" className={IMAGE_CLASS} />
        </SiteLink>
        <SiteLink
          linkKey="downloadAndroidLink"
          target="_blank"
          rel="noopener noreferrer"
          className="w-376 mb:w-308"
        >
          <img
            src={`${ASSET_DIR}/btn-googleplay.png`}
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
        className="-ml-25 w-281 mb:-ml-13 mb:w-220"
      >
        <img src={`${ASSET_DIR}/btn-apk.png`} alt="File APK" className={IMAGE_CLASS} />
      </SiteLink>
    </div>
  );
}
