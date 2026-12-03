/**
 * FORMAT — hàm định dạng hiển thị (chuyển từ xử lý phía server của bản gốc).
 */

/** Định dạng ngày của Hub API: "dd/MM/yyyy - HH:mm:ss". */
const API_DATE_PATTERN = /^(\d{2}\/\d{2}\/\d{4}) - (\d{2}:\d{2}:\d{2})$/;

/**
 * Ngày đăng hiển thị ở danh sách tin: "dd/MM/yyyy - HH:mm:ss" -> "dd/MM/yyyy HH:mm:ss".
 * (HomeController.cs: TryParseExact rồi ToString("dd/MM/yyyy HH:mm:ss").)
 * Chuỗi không đúng định dạng thì trả lại nguyên văn; rỗng thì trả "".
 */
export function formatPublishedAt(value: string | null | undefined): string {
  if (!value) return "";
  const match = API_DATE_PATTERN.exec(value);
  return match ? `${match[1]} ${match[2]}` : value;
}

/** Thêm dấu phẩy ngăn cách hàng nghìn: 81128990 -> "81,128,990" (C#: {0:N0}). */
export function formatNumber(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
