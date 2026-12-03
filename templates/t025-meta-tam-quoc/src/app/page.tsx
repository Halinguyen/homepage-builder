import { HomeMetaSync } from "@/components/layout/HomeMetaSync";
import { LogoAge } from "@/components/layout/LogoAge";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { SectionNav } from "@/components/layout/SectionNav";
import { SideMenu } from "@/components/layout/SideMenu";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AnnouncementSection } from "@/components/sections/home/announcement/AnnouncementSection";
import { CharactersSection } from "@/components/sections/home/CharactersSection";
import { FeaturesSection } from "@/components/sections/home/FeaturesSection";
import { HeroSection } from "@/components/sections/home/HeroSection";
import { RankingSection } from "@/components/sections/home/ranking/RankingSection";

/**
 * PAGE: TRANG CHỦ — route "/" (bản gốc: `Views/Home/Index.cshtml`).
 *
 * Thứ tự section từ trên xuống:
 *   1. HeroSection          logo + slogan + nút xem video
 *   2. AnnouncementSection  tải game, slider, tin tức, link nhanh
 *   3. CharactersSection    giới thiệu 6 tướng
 *   4. FeaturesSection      slider tính năng đặc sắc
 *   5. RankingSection       bảng xếp hạng lực chiến (anchor #section-ranking)
 * Lớp nổi: MobileNavigation (mobile), SectionNav + SideMenu (desktop), LogoAge (nhãn 18+).
 *
 * Thêm/bớt/đổi thứ tự section: chỉ cần sửa JSX bên dưới và
 * src/content/sections.ts + src/content/navigation.ts.
 */
export default function HomePage() {
  return (
    <>
      <HomeMetaSync />
      <MobileNavigation />
      <SectionNav />
      <LogoAge />
      <SideMenu />

      <div data-page="home" className="relative block">
        <main>
          <HeroSection />
          <AnnouncementSection />
          <CharactersSection />
          <FeaturesSection />
          <RankingSection />
        </main>
        <SiteFooter />
      </div>
    </>
  );
}
