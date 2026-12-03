/**
 * FORMAT — hàm định dạng hiển thị (port từ `src/utils/helpers.ts` của bản gốc).
 */

const pad2 = (value: number): string => `0${value}`.slice(-2);

/** Tên thứ theo `Date.getDay()` (0 = Chủ Nhật). */
const WEEKDAY_LABELS = [
  "Chủ Nhật",
  "Thứ 2",
  "Thứ 3",
  "Thứ 4",
  "Thứ 5",
  "Thứ 6",
  "Thứ 7",
];

const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/**
 * Nhãn thời gian của bài viết (bản gốc: `formatViToEN`, dùng dayjs).
 *  - Bài đăng hôm nay : "Hôm nay - HH:mm:ss"
 *  - Bài cũ hơn       : "Thứ 5 - HH:mm:ss"
 * Giờ hiển thị theo múi giờ máy người dùng. Ngày không hợp lệ trả "".
 *
 * @param now mốc "hiện tại" (tham số để kiểm thử).
 */
export function formatPostTime(
  value: string | null | undefined,
  now: Date = new Date(),
): string {
  const date = new Date(value ?? "");
  if (Number.isNaN(date.getTime())) return "";

  const time = `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
  const dayLabel = isSameDay(date, now) ? "Hôm nay" : WEEKDAY_LABELS[date.getDay()];
  return `${dayLabel} - ${time}`;
}

/** Thêm dấu chấm ngăn cách hàng nghìn: 216547389 -> "216.547.389". Rỗng/0 -> "0". */
export function formatNumber(value: number | null | undefined): string {
  return value ? value.toString().replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1.") : "0";
}
