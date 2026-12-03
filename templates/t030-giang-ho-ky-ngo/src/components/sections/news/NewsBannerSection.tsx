import Link from "next/link";

import { SectionShell } from "@/components/ui/SectionShell";
import { HOME_PATH } from "@/lib/urls";

/**
 * SECTION/NEWS/NewsBannerSection — banner đầu trang tin tức và chi tiết tin
 * (bản gốc: `.page1-news`). Giống hero trang chủ nhưng không có video.
 *
 * Desktop: logo game góc trái trên, nhãn 18+, logo Vplay, slogan nhấp nhô.
 * Mobile : chỉ còn logo game ở góc phải; nhãn 18+, logo Vplay và slogan bị ẩn.
 */

const COMMON_DIR = "/assets/images/common";

export function NewsBannerSection() {
  return (
    <SectionShell
      name="news-banner"
      backgroundPc="/assets/images/news/bg-news-banner.jpg"
      backgroundMobile="/assets/images/news/bg-news-banner--mb.jpg"
      innerClassName="pt-20 mb:pt-30"
    >
      <div data-block="news-banner-top" className="relative z-2">
        {/* Logo game */}
        <div className="block w-330 mb:absolute mb:top-120 mb:right-10 mb:w-430 mb:[filter:drop-shadow(0_0_calc(var(--spacing)*10)_#000)]">
          <Link href={HOME_PATH} title="Giang hồ kỳ ngộ">
            <img
              src={`${COMMON_DIR}/logo-game.png`}
              alt="Giang Hồ Kỳ Ngộ"
              className="block h-auto w-full"
            />
          </Link>
        </div>

        {/* Nhãn giới hạn độ tuổi (ẩn ở mobile) */}
        <div className="absolute bottom-30 left-15 w-305 mb:hidden">
          <img
            src={`${COMMON_DIR}/badge-age-18.png`}
            alt="18+"
            className="block h-auto w-full"
          />
        </div>

        {/* Logo nhà phát hành (ẩn ở mobile) */}
        <div className="absolute top-0 right-20 w-157 mb:hidden">
          <img
            src={`${COMMON_DIR}/logo-vplay-white.png`}
            alt="Vplay"
            className="block h-auto w-full"
          />
        </div>

        {/* Ảnh slogan nhấp nhô liên tục (ẩn ở mobile) */}
        <div className="mx-auto mt-340 w-1036 animate-up-down mb:hidden">
          <img
            src={`${COMMON_DIR}/text-slogan.png`}
            alt="Hữu duyên gặp gỡ - Xưng bá võ lâm"
            className="block h-auto w-full"
          />
        </div>
      </div>
    </SectionShell>
  );
}
