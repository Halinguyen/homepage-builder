"use client";

import { useState } from "react";
import { useInView } from "react-intersection-observer";

import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { ScaleLayout } from "@/components/layout/ScaleLayout";
import { SideMenu } from "@/components/layout/SideMenu";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { TopNav } from "@/components/layout/TopNav";
import { VideoModal } from "@/components/layout/VideoModal";
import { CharactersSection } from "@/components/sections/home/CharactersSection";
import { GallerySection } from "@/components/sections/home/GallerySection";
import { HeroSection } from "@/components/sections/home/HeroSection";
import { NewsSection } from "@/components/sections/home/NewsSection";
import { RankingSection } from "@/components/sections/home/ranking/RankingSection";
import { HOME_MENU } from "@/content/navigation";
import { SECTION_IDS } from "@/content/sections";
import { useSectionScroll, useSectionSnap } from "@/hooks/useSectionScroll";
import { useViewport } from "@/hooks/useViewport";

/**
 * PAGE CLIENT: TRANG CHỦ (bản gốc: `page/Home.tsx`).
 *
 * Ghép các lớp của trang và điều phối trạng thái dùng chung giữa chúng:
 *   - TopNav / MobileNavigation  menu, biết section nào đang xem
 *   - SideMenu                   bảng mạng xã hội nổi
 *   - ScaleLayout                khung co giãn chứa 5 section + footer
 *   - VideoModal                 popup video, mở từ nút Play của HeroSection
 *
 * Theo dõi section đang xem: mỗi section được coi là "đang xem" khi lộ >= 30%.
 * Trên màn hình rộng, section vừa lọt vào sẽ tự hít về đầu khung nhìn.
 */

/** Tỉ lệ section phải lộ ra để tính là đang xem. */
const IN_VIEW_THRESHOLD = 0.3;
const IN_VIEW_OPTIONS = { threshold: IN_VIEW_THRESHOLD };

export function HomePageClient() {
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const { width: viewportWidth } = useViewport();
  const { scrollToSection, isProgrammaticScrollRef } = useSectionScroll();

  const hero = useInView(IN_VIEW_OPTIONS);
  const news = useInView(IN_VIEW_OPTIONS);
  const characters = useInView(IN_VIEW_OPTIONS);
  const ranking = useInView(IN_VIEW_OPTIONS);
  const gallery = useInView(IN_VIEW_OPTIONS);

  /** Trạng thái đang xem theo id section, cùng thứ tự với HOME_MENU. */
  const inViewById: Record<string, boolean> = {
    [SECTION_IDS.hero]: hero.inView,
    [SECTION_IDS.news]: news.inView,
    [SECTION_IDS.characters]: characters.inView,
    [SECTION_IDS.ranking]: ranking.inView,
    [SECTION_IDS.gallery]: gallery.inView,
  };
  const menuItems = HOME_MENU.map((item) => ({
    ...item,
    isInView: item.sectionId ? inViewById[item.sectionId] : false,
  }));
  // Section hiện hành = section đầu tiên (từ trên xuống) đang lộ trong khung nhìn.
  const activeSectionId = menuItems.find((item) => item.isInView)?.sectionId ?? undefined;

  useSectionSnap(SECTION_IDS.hero, hero.inView, viewportWidth, isProgrammaticScrollRef);
  useSectionSnap(SECTION_IDS.news, news.inView, viewportWidth, isProgrammaticScrollRef);
  useSectionSnap(SECTION_IDS.characters, characters.inView, viewportWidth, isProgrammaticScrollRef);
  useSectionSnap(SECTION_IDS.ranking, ranking.inView, viewportWidth, isProgrammaticScrollRef);
  useSectionSnap(SECTION_IDS.gallery, gallery.inView, viewportWidth, isProgrammaticScrollRef);

  return (
    <div data-page="home">
      <TopNav
        items={menuItems}
        activeSectionId={activeSectionId}
        onSelectSection={scrollToSection}
      />
      <MobileNavigation items={menuItems} />
      <SideMenu />
      <ScaleLayout>
        <HeroSection sectionRef={hero.ref} onPlayTrailer={() => setIsTrailerOpen(true)} />
        <NewsSection sectionRef={news.ref} />
        <CharactersSection sectionRef={characters.ref} />
        <RankingSection sectionRef={ranking.ref} />
        <GallerySection sectionRef={gallery.ref} />
        <SiteFooter />
      </ScaleLayout>
      {isTrailerOpen && <VideoModal onClose={() => setIsTrailerOpen(false)} />}
    </div>
  );
}
