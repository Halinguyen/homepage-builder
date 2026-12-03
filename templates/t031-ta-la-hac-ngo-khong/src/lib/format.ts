/**
 * FORMAT — hàm định dạng hiển thị.
 * (Ngày đăng bài KHÔNG định dạng lại: API trả sẵn chuỗi "dd/MM/yyyy - HH:mm:ss"
 *  và bản gốc in ra nguyên văn.)
 */

/** Thêm dấu phẩy ngăn cách hàng nghìn: 37029151220 -> "37,029,151,220" (bản gốc: ToString("N0")). */
export function formatNumber(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
