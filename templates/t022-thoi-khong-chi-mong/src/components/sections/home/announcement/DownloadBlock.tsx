import { SiteLink, type SiteLinkKey } from "@/components/ui/SiteLink";

/**
 * BLOCK/announcement/DownloadBlock — cột giữa: icon game + 3 nút tải (bản gốc: `.center-menu`).
 * CHỈ hiện ở desktop. Link tải lấy từ API config.
 */

interface DownloadButton {
  linkKey: SiteLinkKey;
  image: string;
  alt: string;
}

const ASSET_DIR = "/assets/images/home/announcement";

const DOWNLOAD_BUTTONS: DownloadButton[] = [
  { linkKey: "downloadIosLink", image: "btn-ios.png", alt: "Download iOS" },
  { linkKey: "downloadAndroidLink", image: "btn-android.png", alt: "Download Android" },
  { linkKey: "downloadApkLink", image: "btn-apk.png", alt: "Download Apk" },
];

export function DownloadBlock() {
  return (
    <div
      data-block="download"
      className="h-576 w-242 bg-[url(/assets/images/home/announcement/bg-download.png)] bg-cover bg-center bg-no-repeat mb:hidden"
    >
      <div className="mx-auto mb-10 w-205">
        <img
          src="/assets/images/common/icon-app.png"
          alt="icon app"
          className="block h-auto w-full"
        />
      </div>
      <div>
        <div>
          {DOWNLOAD_BUTTONS.map((button) => (
            <SiteLink
              key={button.linkKey}
              linkKey={button.linkKey}
              className="mx-auto mb-20 block w-239 transition-all duration-300 ease-[ease] hover:brightness-120 hover:[transform:scale(1.05)]"
            >
              <img
                src={`${ASSET_DIR}/${button.image}`}
                alt={button.alt}
                className="block h-auto w-full"
              />
            </SiteLink>
          ))}
        </div>
      </div>
    </div>
  );
}
