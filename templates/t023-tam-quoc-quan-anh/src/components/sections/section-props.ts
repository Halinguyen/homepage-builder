/**
 * Props chung của mọi section. Trang (page) theo dõi section nào đang lộ trong
 * khung nhìn bằng `useInView` rồi truyền `sectionRef` xuống để gắn vào thẻ <section>.
 */
export interface SectionProps {
  /** Ref callback từ `useInView` (react-intersection-observer). */
  sectionRef?: (node: Element | null) => void;
}

/** Media query chọn ảnh mobile trong thẻ <picture> (khung thiết kế 768). */
export const MOBILE_MEDIA = "(max-width: 768px)";
