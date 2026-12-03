import type { NextConfig } from "next";

/**
 * Khác template T030: KHÔNG bật `cacheComponents` / `partialPrefetching`.
 * Khung của site này (thanh menu, khung co giãn, footer, banner) đọc đường dẫn hiện tại
 * ở mọi trang. Khi bật `cacheComponents`, với route động (/tin-tuc/[slug],
 * /detail-post/[slug]) toàn bộ khung phải nằm trong <Suspense> và chỉ hiện ra sau khi
 * trình duyệt "mở" boundary, khiến cả trang trống cho tới lúc đó.
 * Tắt đi thì trang được render đầy đủ ngay từ HTML của server.
 */
const nextConfig: NextConfig = {
  // Ba biến cấu hình triển khai (.env) dùng được cả ở code chạy trên trình duyệt: Next ghi giá trị vào bản build.
  env: {
    GAMEHUBID: process.env.GAMEHUBID ?? "",
    APP_URL: process.env.APP_URL ?? "",
    HUB_API_URL: process.env.HUB_API_URL ?? "",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
