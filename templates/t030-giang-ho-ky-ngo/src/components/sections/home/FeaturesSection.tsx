"use client";

import { Carousel } from "@/components/ui/Carousel";
import { SectionShell } from "@/components/ui/SectionShell";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { HOME_SECTIONS } from "@/content/sections";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getSdk } from "@/lib/sdk-client";

/**
 * SECTION/HOME/FeaturesSection — "Giang Hồ Đặc Sắc" (bản gốc: `#page4`).
 *
 * Block duy nhất: features-slider — slider ảnh lớn trong khung tranh,
 * có nút lùi/tiến hai bên và hàng chấm phân trang phía dưới.
 *
 * Dữ liệu: sdk.slides.getSlides() -> lọc slide có `title === "bottom"`.
 * Khi chưa có dữ liệu hiển thị một ảnh mặc định (không có nút, không có chấm).
 */

const ASSET_DIR = "/assets/images/home/features";
/** Vị trí slide do CMS quy ước qua trường `title`. */
const SLIDE_POSITION = "bottom";
const AUTO_PLAY_DEFAULT_MS = 5000;
const AUTO_PLAY_LOADED_MS = 3000;

const SLIDE_IMAGE_CLASS = "h-full w-full object-contain";

/** Nút lùi/tiến: desktop dùng ảnh mũi tên "next", mobile dùng ảnh "prev" (hướng ngược nhau). */
const ARROW_CLASS =
  "h-253 w-195 cursor-pointer bg-[url(/assets/images/common/btn-arrow-next.png)] bg-cover bg-center bg-no-repeat transition-all duration-300 hover:scale-105 hover:brightness-110 mb:h-183 mb:w-135 mb:bg-[url(/assets/images/common/btn-arrow-prev.png)]";

export function FeaturesSection() {
  const { data: slides } = useAsyncData("slides", () => getSdk().slides.getSlides());
  const bottomSlides = (slides ?? []).filter(
    (slide) => slide.title === SLIDE_POSITION,
  );
  const hasApiSlides = bottomSlides.length > 0;

  const slideNodes = hasApiSlides
    ? bottomSlides.map((slide, index) => (
        <div key={slide.image} data-api-source="hub:slides" className="h-full w-full">
          <img
            src={slide.image}
            alt={slide.altText || `Slide ${index + 1}`}
            className={`block ${SLIDE_IMAGE_CLASS}`}
          />
        </div>
      ))
    : [
        <div key="default" className="h-full w-full">
          <img
            data-api-fallback
            src={`${ASSET_DIR}/img-slide-default.png`}
            alt="Slide 1"
            className={`block mb:hidden ${SLIDE_IMAGE_CLASS}`}
          />
          <img
            data-api-fallback
            src={`${ASSET_DIR}/img-slide-default--mb.png`}
            alt="Slide 1"
            className={`hidden mb:block ${SLIDE_IMAGE_CLASS}`}
          />
        </div>,
      ];

  return (
    <SectionShell
      name="features"
      id={HOME_SECTIONS.features.id}
      backgroundPc={`${ASSET_DIR}/bg-features.jpg`}
      backgroundMobile={`${ASSET_DIR}/bg-features--mb.jpg`}
      hasLeaves
    >
      <SectionTitle image={`${ASSET_DIR}/title-features.png`} text="Giang hồ đặc sắc" />

      <Carousel
        key={hasApiSlides ? "api" : "default"}
        name="features-slider"
        slides={slideNodes}
        autoPlayMs={hasApiSlides ? AUTO_PLAY_LOADED_MS : AUTO_PLAY_DEFAULT_MS}
        hasNavigation
        hasPagination
        classNames={{
          root: "mx-auto my-20 w-1200 mb:my-0 mb:w-687",
          viewport: "h-750 mb:h-975",
          // Mỗi slide có khung tranh làm nền (khung ngang ở desktop, khung dọc ở mobile).
          slide:
            "h-720 bg-[url(/assets/images/common/frame-slide.png)] bg-size-[100%_100%] bg-center bg-no-repeat pt-40 pr-55 pb-31 pl-70 mb:h-975 mb:bg-[url(/assets/images/common/frame-slide--mb.png)] mb:px-25 mb:py-40",
          // Lớp điều khiển rộng hơn slider để nút lùi/tiến nằm ngoài hai mép.
          controls:
            "absolute top-0 left-[-10%] flex h-[110%] w-[122%] items-center pb-[10%] mb:left-[-22%] mb:w-[144%]",
          buttons: "flex w-full justify-between mb:mt-[-15%]",
          prevButton: `${ARROW_CLASS} rotate-180 mb:rotate-0`,
          nextButton: `${ARROW_CLASS} mb:rotate-180`,
          pagination:
            "absolute bottom-0 left-0 flex w-full items-center justify-center gap-76 bg-[url(/assets/images/home/features/line-pagination.png)] bg-size-[--spacing(932)] bg-center bg-no-repeat",
          dot: "h-37 w-37 cursor-pointer rounded-[37px] bg-cover bg-center bg-no-repeat transition-all duration-300 mb:rounded-[--spacing(37)]",
          dotActive:
            "scale-120 bg-[url(/assets/images/common/icon-dot-active.png)]",
          // Chấm chưa chọn: tô đen ảnh chấm bằng filter (thứ tự hàm filter phải giữ nguyên).
          dotInactive:
            "bg-[url(/assets/images/common/icon-dot.png)] [filter:invert(1)_brightness(0)]",
        }}
      />
    </SectionShell>
  );
}
