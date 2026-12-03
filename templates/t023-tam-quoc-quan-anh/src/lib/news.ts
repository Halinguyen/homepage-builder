import dayjs from "dayjs";

/**
 * NEWS — hàm xử lý tin tức riêng của site (port từ utils/base.ts và
 * store/storeApi.tsx của bản gốc). Chỉ nhận kiểu tối thiểu để dễ kiểm thử.
 */

interface WithStatusLabel {
  statusLabel: string;
}

/**
 * Sắp xếp danh sách tin đúng như bản gốc (reducer `getpostNews.fulfilled`).
 * Hàm so sánh của bản gốc không đối xứng — bài "HOT" luôn được đẩy lên trước,
 * bài "NEW" đứng trước bài thường — nên giữ nguyên từng dòng để ra cùng thứ tự.
 * Trả về mảng mới, không sửa mảng đầu vào.
 */
export function sortNewsLikeOriginal<T extends WithStatusLabel>(posts: T[]): T[] {
  return [...posts].sort((a, b) => {
    if (a.statusLabel === "HOT") return -1;
    if (b.statusLabel === "NEW") return 1;
    return 0;
  });
}

/** Ngày ngắn "MM/DD" hiển thị cạnh tiêu đề tin trong danh sách. */
export function formatNewsShortDate(date: string): string {
  return dayjs(date).format("MM/DD");
}

/**
 * Ngày giờ ở trang chi tiết và mục "Tin khác" (bản gốc: `formatViToEN`).
 * - Bài đăng hôm nay  -> "Hôm nay - HH:mm:ss"
 * - Các ngày khác      -> " DD/MM/YYYY - HH:mm:ss" (có khoảng trắng đầu như bản gốc)
 * `now` chỉ để kiểm thử.
 */
export function formatNewsDateTime(date: string, now: Date = new Date()): string {
  const value = dayjs(date);
  const isToday = value.format("DD/MM/YYYY") === dayjs(now).format("DD/MM/YYYY");
  const time = value.format("HH:mm:ss");
  return isToday ? `Hôm nay - ${time}` : ` ${value.format("DD/MM/YYYY")} - ${time}`;
}

/** Cắt mảng theo trang (trang bắt đầu từ 1). */
export function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  return items.slice((page - 1) * pageSize, page * pageSize);
}

/** Tổng số trang, tối thiểu 1. */
export function countPages(totalItems: number, pageSize: number): number {
  return Math.max(1, Math.ceil(totalItems / pageSize));
}
