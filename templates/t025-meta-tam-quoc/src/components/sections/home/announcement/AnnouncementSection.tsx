import { SectionShell } from "@/components/ui/SectionShell";
import { HOME_SECTIONS } from "@/content/sections";

import { DownloadBlock } from "./DownloadBlock";
import { NewsTabsBlock } from "./NewsTabsBlock";
import { QuickLinksBlock } from "./QuickLinksBlock";
import { BannerSliderBlock } from "./BannerSliderBlock";

/**
 * SECTION/HOME/AnnouncementSection — "Tin tức Sự kiện" (bản gốc: `#page2`, `.section-2`).
 *
 * Block từ trên xuống:
 *   1. download     (.download-menu)  nút Chơi ngay + khung tải game (icon, iOS, Android, APK)
 *   2. banner-slider + news-tabs (.center-block)  khung viền vàng: slider banner bên trái, tab tin bên phải
 *   3. quick-links  (.list-btn-event) 4 nút: Nạp thẻ, Giftcode, Fanpage, CSKH
 *
 * Desktop: 3 block xếp thành 3 hàng trong lớp nội dung dạng flex-wrap, canh giữa.
 * Mobile : xếp dọc bình thường; section chồng 1px lên section trên để che khe hở.
 */
export function AnnouncementSection() {
  return (
    <SectionShell
      name="announcement"
      id={HOME_SECTIONS.announcement.id}
      backgroundPc="/assets/images/home/announcement/bg-announcement.jpg"
      backgroundMobile="/assets/images/home/announcement/bg-announcement--mb.jpg"
      className="mb:z-3 mb:-mt-[1px]"
      innerClassName="flex flex-row flex-wrap items-center justify-center mb:block mb:pt-10"
    >
      <DownloadBlock />

      {/* Khung viền vàng chứa slider và tin tức */}
      <div className="m-auto flex border-[length:--spacing(2)] border-[#ce8d33] mb:mx-auto mb:my-10 mb:w-690 mb:flex-row mb:flex-wrap mb:border-[length:--spacing(3)]">
        <BannerSliderBlock />
        <NewsTabsBlock />
      </div>

      <QuickLinksBlock />
    </SectionShell>
  );
}
