/**
 * CONTENT/GALLERY — ảnh tĩnh của section "Hình Ảnh Đặc Sắc".
 * Mỗi slide có ảnh desktop (khung 1920) và ảnh mobile (khung 768):
 *   public/assets/images/home/gallery/img-slide-0N.png / img-slide-0N--mb.png
 */
export interface GallerySlide {
  artPc: string;
  artMobile: string;
}

const GALLERY_DIR = "/assets/images/home/gallery";
const GALLERY_SLIDE_COUNT = 5;

export const GALLERY_SLIDES: GallerySlide[] = Array.from(
  { length: GALLERY_SLIDE_COUNT },
  (_, index) => {
    const name = `img-slide-0${index + 1}`;
    return {
      artPc: `${GALLERY_DIR}/${name}.png`,
      artMobile: `${GALLERY_DIR}/${name}--mb.png`,
    };
  },
);

/** Slide hiển thị đầu tiên (vị trí giữa, bản gốc: initialSlide = 2). */
export const GALLERY_INITIAL_SLIDE = 2;
