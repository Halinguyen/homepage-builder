/**
 * CONTENT/FEATURES — ảnh của slider tính năng (FeaturesSection).
 *
 * Bản gốc gắn cứng 6 ảnh trên CDN (`website_assets/t037/slides/slide-N.jpg`) trong
 * `components/SliderCpn.tsx`; template chép về local để chạy độc lập.
 * Thêm/bớt slide = thêm/bớt file ảnh + phần tử trong mảng.
 */
export interface FeatureSlide {
  title: string;
  image: string;
  link: string;
}

const SLIDE_DIR = "/assets/images/home/features";
const SLIDE_COUNT = 6;

export const FEATURE_SLIDES: FeatureSlide[] = Array.from(
  { length: SLIDE_COUNT },
  (_, index) => ({
    title: `Slide ${index + 1}`,
    image: `${SLIDE_DIR}/img-slide-0${index + 1}.jpg`,
    link: "#",
  }),
);
