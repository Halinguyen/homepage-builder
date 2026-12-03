import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { SectionNav } from "@/components/layout/SectionNav";
import { SideMenu } from "@/components/layout/SideMenu";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { AnnouncementSection } from "@/components/sections/home/announcement/AnnouncementSection";
import { CharactersSection } from "@/components/sections/home/CharactersSection";
import { FeaturesSection } from "@/components/sections/home/FeaturesSection";
import { HeroSection } from "@/components/sections/home/HeroSection";
import { RankingSection } from "@/components/sections/home/ranking/RankingSection";
import { PageBackdrop } from "@/components/ui/PageBackdrop";
import { VideoModalProvider } from "@/providers/VideoModalProvider";

/**
 * PAGE: TRANG CHỦ — route "/" (bản gốc: `Views/Home/Index.cshtml`).
 *
 * Thứ tự section từ trên xuống (mỗi section cao cố định để khớp ảnh nền chung):
 *   1. HeroSection          logo + slogan + nút xem video giới thiệu
 *   2. AnnouncementSection  slider, tải game, tin tức, link nhanh
 *   3. CharactersSection    9 môn phái + video
 *   4. FeaturesSection      slider đặc sắc
 *   5. RankingSection       bảng xếp hạng (anchor #section-ranking)
 * Lớp nổi: MobileNavigation (mobile), SideMenu (desktop), SectionNav (nút xếp hạng + nút TOP),
 * popup video (VideoModalProvider, không có nút X ở trang chủ).
 *
 * Thêm/bớt/đổi thứ tự section: sửa JSX bên dưới, src/content/sections.ts và
 * thay ảnh nền trang (bg-home.jpg / bg-home--mb.jpg) cho khớp.
 */
export default function HomePage() {
  return (
    <VideoModalProvider>
      <div data-page="home" className="mx-auto w-full">
        <MobileNavigation isHomePage />
        <PageBackdrop
          backgroundPc="/assets/images/home/bg-home.jpg"
          backgroundMobile="/assets/images/home/bg-home--mb.jpg"
        >
          <HeroSection name="hero" />
          <AnnouncementSection />
          <CharactersSection />
          <FeaturesSection />
          <RankingSection />
        </PageBackdrop>
        <SiteFooter />
        <SectionNav isHomePage />
        <SideMenu isHomePage isCollapsible />
      </div>
    </VideoModalProvider>
  );
}
