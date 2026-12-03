"use client";

import { type ReactNode, useState } from "react";
import { useInView } from "react-intersection-observer";

import { NewsBannerSection } from "@/components/sections/news/NewsBannerSection";
import type { SectionProps } from "@/components/sections/section-props";
import { buildNewsPageMenu, type HeaderMenuItem } from "@/content/navigation";
import { SECTION_IDS } from "@/content/sections";
import { useSectionScroll, useSectionSnap } from "@/hooks/useSectionScroll";
import { useViewport } from "@/hooks/useViewport";

import { MobileNavigation } from "./MobileNavigation";
import { ScaleLayout } from "./ScaleLayout";
import { SideMenu } from "./SideMenu";
import { SiteFooter } from "./SiteFooter";
import { TopNav } from "./TopNav";
import { VideoModal } from "./VideoModal";

/**
 * LAYOUT/NewsPageFrame — khung chung của trang danh sách tin và chi tiết tin
 * (bản gốc: `page/Tintuc.tsx` và `page/Detail.tsx`, hai file gần như giống hệt).
 *
 * Bố cục: TopNav + MobileNavigation (2 mục menu) + SideMenu +
 * ScaleLayout[NewsBannerSection, nội dung, SiteFooter] + VideoModal.
 * Nội dung được truyền vào qua `renderContent` để gắn ref theo dõi khung nhìn.
 */

const IN_VIEW_OPTIONS = { threshold: 0.3 };

/** Trang tin đang dựng: ghi ra `data-page` và chọn section nội dung. */
export type NewsPage = "news-list" | "news-detail";

interface NewsPageFrameProps {
  /** Tên trang, ghi ra `data-page`. */
  page: NewsPage;
  /** id của section nội dung (đích của mục menu "Tin Tức Sự Kiện"). */
  contentSectionId: string;
  /** Render section nội dung; nhận `sectionRef` để gắn vào thẻ <section>. */
  renderContent: (props: SectionProps) => ReactNode;
}

export function NewsPageFrame({ page, contentSectionId, renderContent }: NewsPageFrameProps) {
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const { width: viewportWidth } = useViewport();
  const { scrollToSection, isProgrammaticScrollRef } = useSectionScroll();

  const banner = useInView(IN_VIEW_OPTIONS);
  const content = useInView(IN_VIEW_OPTIONS);

  const [homeItem, contentItem] = buildNewsPageMenu(contentSectionId);
  const menuItems: HeaderMenuItem[] = [
    { ...homeItem, isInView: banner.inView },
    { ...contentItem, isInView: content.inView },
  ];
  const activeSectionId = content.inView && !banner.inView ? contentSectionId : undefined;

  useSectionSnap(SECTION_IDS.newsBanner, banner.inView, viewportWidth, isProgrammaticScrollRef);
  useSectionSnap(contentSectionId, content.inView, viewportWidth, isProgrammaticScrollRef);

  return (
    <div data-page={page}>
      <TopNav
        items={menuItems}
        activeSectionId={activeSectionId}
        onSelectSection={scrollToSection}
      />
      <MobileNavigation items={menuItems} />
      <SideMenu />
      <ScaleLayout>
        <NewsBannerSection sectionRef={banner.ref} onPlayTrailer={() => setIsTrailerOpen(true)} />
        {renderContent({ sectionRef: content.ref })}
        <SiteFooter />
      </ScaleLayout>
      {isTrailerOpen && <VideoModal onClose={() => setIsTrailerOpen(false)} />}
    </div>
  );
}
