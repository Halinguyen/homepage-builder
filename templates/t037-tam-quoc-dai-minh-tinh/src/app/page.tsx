import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { ScaleLayout } from "@/components/layout/ScaleLayout";
import { SideMenu } from "@/components/layout/SideMenu";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AnnouncementSection } from "@/components/sections/home/announcement/AnnouncementSection";
import { CharactersSection } from "@/components/sections/home/CharactersSection";
import { FeaturesSection } from "@/components/sections/home/FeaturesSection";
import { HeroSection } from "@/components/sections/home/HeroSection";
import { RankingSection } from "@/components/sections/home/ranking/RankingSection";
import { HOME_PATH } from "@/lib/urls";

/**
 * PAGE: TRANG CHỦ — route "/" (bản gốc: `page/Home.tsx`).
 *
 * Thứ tự section từ trên xuống (tất cả nằm trong ScaleLayout):
 *   1. HeroSection          video nền + logo + tiêu đề + thanh tải game
 *   2. AnnouncementSection  slider tin, khung tải game, tab tin tức, 4 nút nhanh
 *   3. RankingSection       bảng xếp hạng lực chiến
 *   4. CharactersSection    slider giới thiệu tướng
 *   5. FeaturesSection      slider ảnh tính năng
 *   6. SiteFooter           footer chung của Vplay
 * Lớp nằm ngoài ScaleLayout: MobileNavigation (mobile), SideMenu (desktop).
 *
 * Thêm/bớt/đổi thứ tự section: sửa JSX bên dưới (mỗi section có id "section-{tên}").
 */
export default function HomePage() {
  return (
    <div data-page="home">
      <MobileNavigation currentPath={HOME_PATH} />
      <SideMenu />
      <ScaleLayout>
        <HeroSection />
        <AnnouncementSection />
        <RankingSection />
        <CharactersSection />
        <FeaturesSection />
        <div className="relative">
          <SiteFooter />
        </div>
      </ScaleLayout>
    </div>
  );
}
