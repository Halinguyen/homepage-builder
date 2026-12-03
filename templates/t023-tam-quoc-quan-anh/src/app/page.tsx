import { HomePageClient } from "@/components/pages/HomePageClient";

/**
 * PAGE: TRANG CHỦ — route "/" (bản gốc: `App.tsx` -> `page/Home.tsx`).
 *
 * Thứ tự section từ trên xuống (mỗi section cao đúng một màn hình thiết kế):
 *   1. HeroSection      banner, logo, nút Play trailer, khung tải game
 *   2. NewsSection      slider banner + tab tin tức
 *   3. CharactersSection giới thiệu tướng theo phe
 *   4. RankingSection   bảng xếp hạng lực chiến
 *   5. GallerySection   slider hình ảnh đặc sắc
 * Thêm/bớt/đổi thứ tự section: sửa src/components/pages/HomePageClient.tsx
 * và HOME_MENU trong src/content/navigation.ts.
 */
export default function HomePage() {
  return <HomePageClient />;
}
