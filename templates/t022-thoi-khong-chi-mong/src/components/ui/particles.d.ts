/**
 * Khai báo kiểu cho thư viện `particles.js` (không có sẵn type).
 * Thư viện không export gì; khi import nó gắn hàm `particlesJS` vào `window`.
 */
declare module "particles.js";

interface Window {
  /** Khởi tạo hiệu ứng hạt trong phần tử có id `tagId` theo cấu hình `params`. */
  particlesJS?: (tagId: string, params: Record<string, unknown>) => void;
  /** Danh sách instance đang chạy (thư viện tự quản lý). */
  pJSDom?: Array<{ pJS: { fn: { vendors: { destroypJS: () => void } } } }>;
}
