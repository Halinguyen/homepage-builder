/**
 * Marker DOM cho dữ liệu động (đọc bởi detector/live-edit, không ảnh hưởng giao diện).
 *   - `data-api-source="<nguồn>"`: phần tử bọc NỘI DUNG render từ API (không phải slot sửa được).
 *   - `data-api-fallback`: ảnh dự phòng đang hiện vì API trống/lỗi (vẫn là slot, role "fallback").
 * Khung tĩnh bao quanh giữ `data-section` / `data-block` như bình thường, không gắn marker này.
 */
export type ApiSource = "hub:config" | "hub:slides" | "hub:categories" | "hub:posts" | "ranking";

export type ApiMarkerAttrs = { "data-api-source": ApiSource } | { "data-api-fallback": true };

/** Thuộc tính cho một ảnh lấy từ API `source`, hoặc ảnh dự phòng khi `isFromApi` là false. */
export function apiImageAttrs(source: ApiSource, isFromApi: boolean): ApiMarkerAttrs {
  return isFromApi ? { "data-api-source": source } : { "data-api-fallback": true };
}
