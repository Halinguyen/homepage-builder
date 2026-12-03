import { SectionShell } from "@/components/ui/SectionShell";
import { HOME_SECTIONS } from "@/content/sections";

import { DownloadBlock } from "./DownloadBlock";
import { NewsTabsBlock } from "./NewsTabsBlock";
import { QuickLinksBlock } from "./QuickLinksBlock";
import { BannerSliderBlock } from "./BannerSliderBlock";

/**
 * SECTION/HOME/AnnouncementSection — "Bố Cáo Giang Hồ" (bản gốc: `#page2`).
 *
 * Block từ trên xuống:
 *   1. download     (.block1) thanh tải game: Chơi ngay, icon, App Store, Google Play, APK
 *   2. slider + news (.block2) slider banner "top" bên trái, tab tin tức bên phải
 *   3. quick-links  (.block3) 4 nút: Nạp tiền, Giftcode, Fanpage, CSKH
 */
export function AnnouncementSection() {
  return (
    <SectionShell
      name="announcement"
      id={HOME_SECTIONS.announcement.id}
      backgroundPc="/assets/images/home/announcement/bg-announcement.jpg"
      backgroundMobile="/assets/images/home/announcement/bg-announcement--mb.jpg"
      hasLeaves
      innerClassName="pt-44"
    >
      <DownloadBlock />

      {/* Hàng giữa: desktop xếp ngang, mobile xuống dòng */}
      <div className="mx-auto mt-80 flex w-1460 items-center justify-center gap-20 mb:mt-10 mb:w-full mb:flex-row mb:flex-wrap mb:gap-0">
        <BannerSliderBlock />
        <NewsTabsBlock />
      </div>

      <QuickLinksBlock />
    </SectionShell>
  );
}
