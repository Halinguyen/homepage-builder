"use client";

import { Carousel } from "@/components/ui/Carousel";
import { BANNER_SLIDES } from "@/content/slides";
import { toSafeUrl } from "@/lib/urls";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * BLOCK/announcement/BannerSliderBlock — slider 5 banner (bản gốc: `#slider-p2`, Owl Carousel).
 *
 * Ảnh là tĩnh (src/content/slides.ts). Mỗi banner là một link; URL lấy từ API
 * config theo thứ tự: `link_banner`, `link_banner 2`... (siteConfig.bannerLinks).
 * Tự chuyển slide mỗi 5 giây; không có nút điều hướng hay chấm phân trang nhìn thấy.
 */

/** Chu kỳ tự chạy mặc định của Owl Carousel khi `autoPlay: true`. */
const AUTO_PLAY_MS = 5000;

export function BannerSliderBlock() {
  const config = useSiteConfig();

  const slideNodes = BANNER_SLIDES.map((image, index) => (
    // Link trong slider không có hiệu ứng hover toàn cục (bản gốc tắt trong owl.carousel.css).
    // Mobile: ảnh giữ tỉ lệ gốc, phần cao hơn khung bị cắt ở đáy (giống bản gốc).
    <a
      key={image}
      href={toSafeUrl(config?.bannerLinks[index])}
      className="h-full w-full transition-none hover:transform-none hover:filter-none mb:h-auto"
    >
      <img
        src={image}
        alt={`Slide ${index + 1}`}
        className="block h-full w-full object-cover mb:h-auto"
      />
    </a>
  ));

  return (
    <Carousel
      name="banner-slider"
      slides={slideNodes}
      autoPlayMs={AUTO_PLAY_MS}
      classNames={{
        root: "h-338 w-600 mb:h-422 mb:w-807 mb:bg-black",
        viewport: "h-full",
        track: "h-full",
        slide: "h-full mb:h-auto",
      }}
    />
  );
}
