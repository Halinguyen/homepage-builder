/**
 * DEVICE — nhận diện hệ điều hành của thiết bị từ user agent
 * (port từ `getDevice` trong utils/base.ts của bản gốc). Chỉ gọi ở trình duyệt.
 */
export type DeviceOs = "IOS" | "ADR" | "WP" | "PC";

export function getDeviceOs(): DeviceOs {
  const userAgent = navigator.userAgent || navigator.vendor;

  if (/windows phone/i.test(userAgent)) return "WP";
  if (/android/i.test(userAgent)) return "ADR";

  const isIos = /iPad|iPhone|iPod/.test(userAgent);
  // iPadOS 13+ tự nhận là Mac nhưng có màn hình cảm ứng.
  const isIpadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  if (isIos || isIpadOs) return "IOS";

  return "PC";
}
