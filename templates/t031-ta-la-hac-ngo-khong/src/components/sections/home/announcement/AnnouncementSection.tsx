import { SectionShell } from "@/components/ui/SectionShell";
import { HOME_SECTIONS } from "@/content/sections";

import { BannerSliderBlock } from "./BannerSliderBlock";
import { DownloadBlock } from "./DownloadBlock";
import { NewsTabsBlock } from "./NewsTabsBlock";
import { QuickLinksBlock } from "./QuickLinksBlock";

/**
 * SECTION/HOME/AnnouncementSection — tải game + tin tức (bản gốc: `#page2`).
 *
 * Block từ trên xuống:
 *   1. download      (.block1) thanh tải game: Chơi ngay, icon, App Store, Google Play, APK
 *   2. slider + news (.block2) slider 5 banner bên trái, tab tin tức bên phải
 *   3. quick-links   (.block3) 4 nút: Nạp tiền, Giftcode, Fanpage, CSKH
 */
export function AnnouncementSection() {
  return (
    <SectionShell
      name="announcement"
      id={HOME_SECTIONS.announcement.id}
      backgroundPc="/assets/images/home/announcement/bg-announcement.webp"
      backgroundMobile="/assets/images/home/announcement/bg-announcement--mb.webp"
      innerClassName="pt-30 mb:pt-25"
    >
      <DownloadBlock />

      {/* Hàng giữa: desktop xếp ngang hai đầu, mobile xuống dòng và canh giữa */}
      <div className="mx-auto mt-63 flex w-1267 items-center justify-between mb:mt-33 mb:w-full mb:flex-row mb:flex-wrap mb:justify-center mb:gap-0">
        <BannerSliderBlock />
        <NewsTabsBlock />
      </div>

      <QuickLinksBlock />
    </SectionShell>
  );
}
