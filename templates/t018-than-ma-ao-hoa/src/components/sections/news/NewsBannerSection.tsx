import { HeroSection } from "@/components/sections/home/HeroSection";

/**
 * SECTION/NEWS/NewsBannerSection — phần đầu của trang danh sách tin và chi tiết tin
 * (bản gốc: `Banner` dùng chung với trang chủ).
 *
 * Block: giống HeroSection; chỉ khác tên section (`news-banner`) để phân biệt với `hero`.
 */
export function NewsBannerSection() {
  return <HeroSection name="news-banner" />;
}
