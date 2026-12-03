import { HeroSection } from "@/components/sections/home/HeroSection";

/**
 * SECTION/NEWS/NewsBannerSection — phần đầu của trang danh sách tin và chi tiết tin
 * (bản gốc: banner video dùng chung với trang chủ).
 *
 * Block: giống HeroSection (hero-video, hero-title, hero-download); chỉ khác tên section
 * (`news-banner`) để phân biệt với `hero` của trang chủ.
 */
export function NewsBannerSection() {
  return <HeroSection name="news-banner" />;
}
