import { HOME_SECTIONS } from "@/content/sections";

import { BannerSliderBlock } from "./BannerSliderBlock";
import { DownloadBlock } from "./DownloadBlock";
import { NewsTabsBlock } from "./NewsTabsBlock";
import { QuickLinksBlock } from "./QuickLinksBlock";

/**
 * SECTION/HOME/AnnouncementSection — khu vực tải game và tin tức (bản gốc: `#section2`).
 *
 * Block:
 *   - banner-slider (.swiper-topup)   slider banner trong khung, bên trái
 *   - download      (.center-menu)    icon game + 3 nút tải, ở giữa (chỉ desktop)
 *   - news-tabs   (.news-block)      tin tức theo tab, bên phải
 *   - quick-links (.list-btn-event)  4 nút: Nạp thẻ, Giftcode, Fanpage, CSKH
 *
 * Desktop: 3 khối trên xếp một hàng, hàng nút nằm dưới và chồng nhẹ lên trên.
 * Mobile : hàng nút được đưa lên đầu section, hai khối còn lại xếp dọc.
 */
export function AnnouncementSection() {
  return (
    <section
      id={HOME_SECTIONS.announcement.id}
      data-section="announcement"
      className="relative block h-715 overflow-hidden mb:h-1595"
    >
      <div className="flex flex-row flex-wrap items-center justify-center gap-30 mb:gap-x-0 mb:gap-y-20 mb:pt-270">
        <BannerSliderBlock />
        <DownloadBlock />
        <NewsTabsBlock />
        <QuickLinksBlock />
      </div>
    </section>
  );
}
