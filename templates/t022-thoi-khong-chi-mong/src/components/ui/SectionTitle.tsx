/**
 * UI/SectionTitle — tiêu đề section dạng ảnh chữ, nhấp nhô nhẹ (bản gốc: `.page-title`).
 * Rộng tối đa 755px (desktop) / 503px (mobile), canh giữa.
 */
interface SectionTitleProps {
  /** Đường dẫn ảnh tiêu đề. */
  image: string;
  /** Nội dung chữ của tiêu đề (cho SEO và trình đọc màn hình). */
  text: string;
}

export function SectionTitle({ image, text }: SectionTitleProps) {
  return (
    <h2
      data-element="section-title"
      className="mx-auto max-w-755 animate-title-bob mb:max-w-503"
    >
      <img src={image} alt={text} className="block h-auto w-full" />
    </h2>
  );
}
