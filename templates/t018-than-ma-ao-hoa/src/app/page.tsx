import { CharactersSection } from "@/components/sections/home/characters/CharactersSection";
import { FeaturesSection } from "@/components/sections/home/FeaturesSection";
import { HeroSection } from "@/components/sections/home/HeroSection";
import { NewsSection } from "@/components/sections/home/news/NewsSection";

/**
 * PAGE: TRANG CHỦ — route "/" (bản gốc: `src/app/page.tsx`).
 *
 * Thứ tự section từ trên xuống (trên desktop mỗi section là một "trang" cuộn):
 *   1. HeroSection        banner video + logo + nút tải game
 *   2. CharactersSection  4 nhân vật (desktop) / 4 cách chơi (mobile)
 *   3. FeaturesSection    slider ảnh đặc sắc
 *   4. NewsSection        slider banner + tin tức theo tab
 * Footer trang chủ do RootLayout gắn sau các section.
 *
 * Thêm/bớt/đổi thứ tự section: chỉ cần sửa JSX bên dưới.
 */
export default function HomePage() {
  return (
    <div data-page="home">
      <HeroSection />
      <CharactersSection />
      <FeaturesSection />
      <NewsSection />
    </div>
  );
}
