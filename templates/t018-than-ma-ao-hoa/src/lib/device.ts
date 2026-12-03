/**
 * DEVICE — nhận diện thiết bị theo user agent (port từ `getSystem` / `getDevice`
 * trong `src/utils/helpers.ts` của bản gốc). Chỉ gọi ở trình duyệt.
 *
 * Lưu ý: bản gốc dùng SONG SONG hai cách nhận diện và template giữ đúng như vậy:
 *   - theo user agent (file này)  -> quyết định khoảng đệm, cuộn theo trang, footer
 *   - theo chiều rộng màn hình    -> quyết định bố cục mobile/desktop
 *     (xem src/hooks/useViewport.ts)
 */

/** "MB" = điện thoại/máy tính bảng, "PC" = còn lại. */
export type SystemKind = "MB" | "PC";
/** Hệ điều hành di động cụ thể. */
export type DeviceOs = "IOS" | "ADR" | "WP" | "PC";

const WINDOWS_PHONE_PATTERN = /windows phone/i;
const ANDROID_PATTERN = /android/i;
const IOS_PATTERN = /iPad|iPhone|iPod/;

export function getDeviceOs(): DeviceOs {
  const userAgent = navigator.userAgent || navigator.vendor;
  // Windows Phone phải xét trước vì UA của nó cũng chứa "Android".
  if (WINDOWS_PHONE_PATTERN.test(userAgent)) return "WP";
  if (ANDROID_PATTERN.test(userAgent)) return "ADR";
  if (IOS_PATTERN.test(userAgent)) return "IOS";
  return "PC";
}

export function getSystem(): SystemKind {
  return getDeviceOs() === "PC" ? "PC" : "MB";
}
