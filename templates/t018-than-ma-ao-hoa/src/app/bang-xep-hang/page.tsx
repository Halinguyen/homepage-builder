import { HeroSection } from "@/components/sections/home/HeroSection";
import { RankingSection } from "@/components/sections/ranking/RankingSection";

/**
 * PAGE: BẢNG XẾP HẠNG — route "/bang-xep-hang" (bản gốc: `src/app/rank/page.tsx`).
 */
export default function RankingPage() {
  return (
    <div data-page="ranking">
      <HeroSection />
      <RankingSection />
    </div>
  );
}
