"use client";

import Link from "next/link";
import { useState } from "react";

import { SectionShell } from "@/components/ui/SectionShell";
import { API_LIMITS } from "@/config/api.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useViewport } from "@/hooks/useViewport";
import { getSdk } from "@/lib/sdk-client";
import { buildSectionAnchor, NEWS_LIST_PATH } from "@/lib/urls";

import { BannerSliderBlock } from "./BannerSliderBlock";
import { DownloadBlock } from "./DownloadBlock";
import { NewsTabsBlock } from "./NewsTabsBlock";
import { QuickLinksBlock } from "./QuickLinksBlock";

/**
 * SECTION/HOME/AnnouncementSection — khu tin tức + tải game (bản gốc: `components/news/News.tsx`,
 * "Section 2" của trang chủ).
 *
 * Bố cục desktop (> 768px), canh giữa section:
 *   [ banner-slider ] [ download ] [ khung tin: news-tabs (tab + danh sách) + "Xem thêm" ]
 *   [ quick-links: 4 nút ngang ]
 * Bố cục mobile (<= 768px), xếp dọc:
 *   quick-links -> banner-slider -> khung tin
 *
 * Dữ liệu:
 *   sdk.news.getHomeCategories()  -> tab chuyên mục (tab đầu tiên được chọn sẵn)
 *   sdk.slides.getSlides()        -> slider
 *   sdk.news.getPosts({ categoryId, limit: 4 }) -> tin của tab đang chọn
 */

const ASSET_DIR = "/assets/images/home/announcement";

export function AnnouncementSection() {
  const { isDesktop } = useViewport();
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const { data: categoryData } = useAsyncData("home-categories", () =>
    getSdk().news.getHomeCategories(),
  );
  const { data: slideData } = useAsyncData("slides", () => getSdk().slides.getSlides());

  const categories = categoryData ?? [];
  const slides = slideData ?? [];
  const activeCategory =
    categories.find((category) => category.slug === selectedSlug) ?? categories[0];

  const { data: postData } = useAsyncData(
    activeCategory ? `home-posts:${activeCategory.id}` : null,
    () =>
      getSdk().news.getPosts({
        categoryId: activeCategory?.id,
        limit: API_LIMITS.homeNews,
      }),
  );
  const posts = postData ?? [];

  const tabsProps = {
    categories,
    activeSlug: activeCategory?.slug ?? "",
    onSelectCategory: setSelectedSlug,
    posts,
  };

  return (
    <SectionShell
      name="announcement"
      backgroundPc={`${ASSET_DIR}/bg-announcement.webp`}
      backgroundMobile={`${ASSET_DIR}/bg-announcement--mb.webp`}
    >
      {isDesktop ? (
        <div className="absolute top-0 left-0 flex h-full w-full flex-col items-center justify-center">
          <div className="relative flex w-full items-center justify-center gap-35">
            <div className="relative">
              <div className="w-full max-w-560">
                <BannerSliderBlock
                  slides={slides}
                  imageClassName="aspect-560/450 object-contain"
                />
              </div>
            </div>

            <DownloadBlock />

            {/* Khung tin: ảnh khung quyết định kích thước, nội dung phủ lên trên */}
            <div className="relative mt-32">
              <img src={`${ASSET_DIR}/frame-news.webp`} alt="" loading="lazy" />
              <div className="absolute top-0 left-0 h-full w-full px-16 py-16">
                <NewsTabsBlock {...tabsProps} listClassName="mt-20 mr-16 ml-32" />
              </div>
              <Link
                href={buildSectionAnchor("news-list", NEWS_LIST_PATH)}
                className="relative bottom-50 left-[75%] p-8 fs-18 leading-28 text-black hover:text-primary"
              >
                Xem thêm
              </Link>
            </div>
          </div>

          <QuickLinksBlock variant="desktop" />
        </div>
      ) : (
        <div className="absolute top-32 left-0 mx-100">
          <QuickLinksBlock variant="mobile" />

          <div className="relative mx-auto mt-12 w-full max-w-564">
            <BannerSliderBlock
              slides={slides}
              imageClassName="aspect-560/450 w-full object-cover"
            />
          </div>

          <div className="relative mx-auto mt-16 max-w-640">
            <img src={`${ASSET_DIR}/frame-news--mb.webp`} alt="" loading="lazy" />
            <div className="absolute top-0 left-0 h-full w-full px-32 py-16">
              <NewsTabsBlock {...tabsProps} listClassName="mt-20" />
            </div>
            <Link
              href={NEWS_LIST_PATH}
              className="relative bottom-48 left-[75%] p-8 fs-18 leading-28 text-black hover:text-[#148D6F]"
            >
              Xem thêm
            </Link>
          </div>
        </div>
      )}
    </SectionShell>
  );
}
