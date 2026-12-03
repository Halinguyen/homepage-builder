/**
 * FORMAT — hàm định dạng hiển thị (port từ xử lý phía server của bản gốc:
 * Controllers/HomeController.cs và Views/Home/Index.cshtml).
 */

/** Định dạng ngày do Hub API trả về: "dd/MM/yyyy - HH:mm:ss". */
const API_DATE_PATTERN = /^(\d{2}\/\d{2}\/\d{4}) - (\d{2}:\d{2}:\d{2})$/;

/**
 * Bỏ dấu gạch giữa ngày và giờ: "25/06/2025 - 16:06:22" -> "25/06/2025 16:06:22".
 * Dùng ở khối tin trang chủ và trang danh sách tin (trang chi tiết hiển thị nguyên văn).
 * Chuỗi không đúng định dạng thì trả lại nguyên văn; rỗng thì trả "".
 */
export function formatPublishedAt(value: string | null | undefined): string {
  if (!value) return "";
  const match = API_DATE_PATTERN.exec(value);
  return match ? `${match[1]} ${match[2]}` : value;
}

/** Thêm dấu phẩy ngăn cách hàng nghìn: 1229632779 -> "1,229,632,779". */
export function formatNumber(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
