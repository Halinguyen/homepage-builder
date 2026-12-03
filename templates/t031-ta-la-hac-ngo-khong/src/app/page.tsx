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
 *   1. HeroSection          banner + nút trailer
 *   2. AnnouncementSection  tải game, slider banner, tin tức, link nhanh
 *   3. CharactersSection    giới thiệu 4 môn phái
 *   4. FeaturesSection      slider tính năng
 *   5. RankingSection       bảng xếp hạng lực chiến + thanh nav đáy
 * Lớp nổi: MobileNavigation (mobile), SideMenu + SectionNav (desktop).
 *
 * Thêm/bớt/đổi thứ tự section: sửa JSX bên dưới và
 * src/content/sections.ts + src/content/navigation.ts.
 */
export default function HomePage() {
  return (
    <>
      <div data-page="home">
        <MobileNavigation />
        <main>
          <HeroSection isHomePage />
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
