/**
 * CONTENT/SLIDES — ảnh tĩnh của hai slider trang chủ.
 * (Site này KHÔNG lấy slide từ API: ảnh gắn cứng trong HTML bản gốc. Chỉ có
 *  link bấm của 5 banner là lấy từ API config: `link_banner` ... `link_banner 5`.)
 */

/** Số ảnh của mỗi slider. */
const SLIDE_COUNT = 5;

const numbered = (dir: string, prefix: string): string[] =>
  Array.from(
    { length: SLIDE_COUNT },
    (_, index) => `${dir}/${prefix}-0${index + 1}.png`,
  );

/** Slider banner nhỏ ở section Tin Tức; ảnh thứ i mở `siteConfig.bannerLinks[i]`. */
export const BANNER_SLIDES = numbered(
  "/assets/images/home/announcement",
  "img-banner",
);

/** Slider ảnh lớn ở section Tính Năng. */
export const FEATURE_SLIDES = numbered(
  "/assets/images/home/features",
  "img-feature",
);
