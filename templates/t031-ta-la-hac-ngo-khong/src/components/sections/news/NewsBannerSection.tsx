import { HeroSection } from "@/components/sections/home/HeroSection";

/**
 * SECTION/NEWS/NewsBannerSection — banner đầu trang danh sách tin và chi tiết tin
 * (bản gốc: `_TopBanner.cshtml`). Dùng lại đúng HeroSection của trang chủ,
 * chỉ đổi `data-section` thành "news-banner".
 */
export function NewsBannerSection() {
  return <HeroSection name="news-banner" />;
}
