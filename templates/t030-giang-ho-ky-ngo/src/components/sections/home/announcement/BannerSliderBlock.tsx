"use client";

import { Carousel } from "@/components/ui/Carousel";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getSdk } from "@/lib/sdk-client";

/**
 * BLOCK/announcement/BannerSliderBlock — slider banner nhỏ (bản gốc: `#slider-p2`).
 *
 * Block: banner-slider.
 * Dữ liệu: sdk.slides.getSlides() -> lọc slide có `title === "top"`.
 * Khi chưa có dữ liệu (đang nạp / lỗi / rỗng) hiển thị một ảnh mặc định.
 * Slider này không có nút điều hướng hay chấm phân trang nhìn thấy được.
 */

const FALLBACK_SLIDE_IMAGE = "/assets/images/home/announcement/img-slide-default.png";
/** Vị trí slide do CMS quy ước qua trường `title`. */
const SLIDE_POSITION = "top";
/** Chu kỳ tự chạy: 5s với ảnh mặc định, 3s sau khi có dữ liệu API (giống bản gốc). */
const AUTO_PLAY_DEFAULT_MS = 5000;
const AUTO_PLAY_LOADED_MS = 3000;

const SLIDE_IMAGE_CLASS = "block h-full w-full object-cover";

export function BannerSliderBlock() {
  const { data: slides } = useAsyncData("slides", () => getSdk().slides.getSlides());
  const topSlides = (slides ?? []).filter((slide) => slide.title === SLIDE_POSITION);
  const hasApiSlides = topSlides.length > 0;

  const slideNodes = hasApiSlides
    ? topSlides.map((slide, index) => (
        <div key={slide.image} data-api-source="hub:slides" className="h-full w-full">
          <img
            src={slide.image}
            alt={slide.title || `Slide ${index + 1}`}
            className={SLIDE_IMAGE_CLASS}
          />
        </div>
      ))
    : [
        <div key="default" className="h-full w-full">
          <img
            data-api-fallback
            src={FALLBACK_SLIDE_IMAGE}
            alt="Slide 1"
            className={SLIDE_IMAGE_CLASS}
          />
        </div>,
      ];

  return (
    <Carousel
      // Đổi key để slider quay về slide đầu khi dữ liệu API thay ảnh mặc định.
      key={hasApiSlides ? "api" : "default"}
      name="banner-slider"
      slides={slideNodes}
      autoPlayMs={hasApiSlides ? AUTO_PLAY_LOADED_MS : AUTO_PLAY_DEFAULT_MS}
      classNames={{
        root: "h-459 w-765",
        // Khung ảnh trang trí làm nền, ảnh slide nằm lọt bên trong nhờ padding.
        viewport:
          "rounded-[--spacing(10)] bg-[url(/assets/images/common/frame-slide.png)] bg-size-[100%_100%] bg-center bg-no-repeat",
        slide: "h-459 pt-38 pr-39 pb-14 pl-44",
      }}
    />
  );
}
