import { HeroSection } from "@/components/sections/home/HeroSection";

import type { SectionProps } from "../section-props";

/**
 * SECTION/NEWS/NewsBannerSection — phần đầu của trang danh sách tin và chi tiết tin
 * (bản gốc: banner dùng chung với trang chủ).
 *
 * Block: giống HeroSection (hero-title, hero-actions, hero-download); chỉ khác tên section
 * (`news-banner`) để phân biệt với `hero` của trang chủ.
 */
interface NewsBannerSectionProps extends SectionProps {
  /** Bấm nút Play: mở popup video trailer. */
  onPlayTrailer: () => void;
}

export function NewsBannerSection({ sectionRef, onPlayTrailer }: NewsBannerSectionProps) {
  return <HeroSection name="news-banner" sectionRef={sectionRef} onPlayTrailer={onPlayTrailer} />;
}
