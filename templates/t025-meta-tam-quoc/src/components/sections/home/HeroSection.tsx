import { GameIntroBlock } from "@/components/ui/GameIntroBlock";
import { SectionShell } from "@/components/ui/SectionShell";
import { HOME_SECTIONS } from "@/content/sections";

/**
 * SECTION/HOME/HeroSection — màn hình đầu tiên (bản gốc: `#page1`, `.section-1`).
 *
 * Nội dung là cụm giới thiệu game dùng chung (GameIntroBlock):
 * logo game, logo Vplay, slogan, nút xem video.
 * Nhãn 18+ và các menu nổi không thuộc section này (xem src/app/page.tsx).
 */
export function HeroSection() {
  return (
    <SectionShell
      name="hero"
      id={HOME_SECTIONS.hero.id}
      backgroundPc="/assets/images/home/hero/bg-hero.jpg"
      backgroundMobile="/assets/images/home/hero/bg-hero--mb.jpg"
      innerClassName="pt-25 mb:pt-125"
    >
      <GameIntroBlock variant="home" />
    </SectionShell>
  );
}
