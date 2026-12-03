/**
 * UI/SectionTitle — tiêu đề section dạng ảnh chữ (bản gốc: `h2.title`).
 * Rộng 737px (desktop) / 730px (mobile), canh giữa.
 */
interface SectionTitleProps {
  /** Đường dẫn ảnh tiêu đề. */
  image: string;
  /** Nội dung chữ của tiêu đề (cho SEO và trình đọc màn hình). */
  text: string;
}

export function SectionTitle({ image, text }: SectionTitleProps) {
  return (
    <h2 data-element="section-title" className="relative z-2 mx-auto w-737 mb:w-730">
      <img src={image} alt={text} className="block h-auto w-full" />
    </h2>
  );
}
