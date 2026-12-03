import { HeroSection } from "@/components/sections/home/HeroSection";

/**
 * SECTION/NEWS/NewsBannerSection — màn đầu của trang danh sách tin và chi tiết tin
 * (bản gốc: `.section1` trong News.cshtml / NewsDetail.cshtml).
 *
 * Dùng lại HeroSection với `data-section="news-banner"`: không nhãn 18+, nút play mở video
 * cố định (STATIC_LINKS.newsPageIntroYoutubeId). Nằm trên ảnh nền chung của trang nên không có nền riêng.
 */
export function NewsBannerSection() {
  return <HeroSection name="news-banner" />;
}
