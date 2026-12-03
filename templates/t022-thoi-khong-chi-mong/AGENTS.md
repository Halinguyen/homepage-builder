<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Ghi chú riêng của project (đọc trước khi sửa)

- Tổng quan, cách chạy, cách chuyển mock sang API thật: `README.md`.
- Quy chuẩn đặt tên và cấu trúc chung của mọi site: `../STANDARD.md` (nguồn đúng duy nhất). Bảng ánh xạ riêng của site này: `docs/NAMING.md`.
- Ánh xạ asset gốc sang asset mới: `docs/ASSET-MAP.md`.
- Số trong class Tailwind là px trên file thiết kế (desktop 1920, mobile 768; mốc chuyển 1024px), khai báo ở `src/app/globals.css`. Không đổi `--spacing`.
- Mọi dữ liệu động đi qua `getSdk()` (`src/lib/sdk-client.ts`); không gọi `fetch` trực tiếp trong component.
- Thêm endpoint: thêm hàm vào `src/lib/vtvlive-sdk/modules.ts` và route mock cùng đường dẫn trong `src/app/(mock-api)`.
- Kiểm tra trước khi xong việc: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
- Mỗi trang dùng MỘT ảnh nền dài quyết định chiều cao trang; section có chiều cao cố định để khớp ảnh nền (`src/components/ui/PageBackdrop.tsx`).
- Route tin: `/tin-tuc`, `/tin-tuc/danh-muc/{slug}`, `/tin-tuc/{slug}`; dựng đường dẫn qua `src/lib/urls.ts`, không viết chuỗi route tay.
- Slider dùng thư viện Swiper (khởi tạo trong `useEffect`), KHÔNG nạp CSS của Swiper; chấm/nút do Swiper sinh ra style qua selector con `[&_.swiper-...]`.
