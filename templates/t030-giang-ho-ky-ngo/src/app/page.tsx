import { HomeMetaSync } from "@/components/layout/HomeMetaSync";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { SectionNav } from "@/components/layout/SectionNav";
import { SideMenu } from "@/components/layout/SideMenu";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AnnouncementSection } from "@/components/sections/home/announcement/AnnouncementSection";
import { CharactersSection } from "@/components/sections/home/CharactersSection";
import { FeaturesSection } from "@/components/sections/home/FeaturesSection";
import { HeroSection } from "@/components/sections/home/HeroSection";
import { RankingSection } from "@/components/sections/home/ranking/RankingSection";
import { PAGE_META } from "@/config/site.config";

/**
 * PAGE: TRANG CHỦ — route "/" (bản gốc: `Pages/Index.cshtml`).
 *
 * Thứ tự section từ trên xuống:
 *   1. HeroSection          video nền + logo + slogan
 *   2. AnnouncementSection  tải game, slider, tin tức, link nhanh
 *   3. CharactersSection    giới thiệu 6 nhân vật
 *   4. FeaturesSection      slider tính năng đặc sắc
 *   5. RankingSection       bảng xếp hạng lực chiến + thanh nav đáy
 * Lớp nổi: MobileNavigation (mobile), SideMenu + SectionNav (desktop).
 *
 * Thêm/bớt/đổi thứ tự section: chỉ cần sửa JSX bên dưới và
 * src/content/sections.ts + src/content/navigation.ts.
 */
export default function HomePage() {
  return (
    <>
      <HomeMetaSync />
      <div data-page="home">
        <h1 className="sr-only">{PAGE_META.home.hiddenHeading}</h1>
        <MobileNavigation />
        <main>
          <HeroSection />
          <AnnouncementSection />
          <CharactersSection />
          <FeaturesSection />
          <RankingSection />
        </main>
        <SiteFooter />
      </div>
      <SideMenu />
      <SectionNav />
    </>
  );
}
