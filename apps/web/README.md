# @wp/web

Dashboard và editor (Next.js App Router, React, Tailwind CSS, TanStack Query, Zustand). Thiết kế: `KIEN_TRUC.md` mục 4.2, 14 và 24.

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL
pnpm dev                     # http://localhost:7000
pnpm typecheck && pnpm test && pnpm build
```

- **Đăng nhập** do VLIVE IAM lo. FE không cầm token: bấm nút → `GET {API}/auth/login` → IAM → cookie phiên HttpOnly do API đặt. Mọi `fetch` dùng `credentials: "include"` (`src/lib/api.ts`). FE và API phải **cùng site**.
- **Server state** ở TanStack Query (`src/features/*/hooks.ts`). **Zustand** (`src/stores`) chỉ giữ UI state: viewport, panel, bản nháp JSON chưa lưu, lỗi của lần lưu gần nhất.
- **Quyền** (`src/lib/permission`): `can()` và `<Can>` chỉ để ẩn/hiện giao diện; API hỏi IAM và trả 403.
- **Manifest** sửa theo 5 phần (assets, content, theme, styles, metadata) bằng JSON textarea, validate ở client bằng `@wp/manifest`, lưu với `expectedVersion` (409 → banner xung đột, `MANIFEST_INVALID` → hiện từng lỗi). Monaco sẽ lazy-load ở màn CSS sau, không có trong bundle mặc định.
- **Preview**: POST preview → 202 + `jobId` → poll `GET /api/v1/jobs/:id` mỗi 1,5 giây; iframe sandbox chỉ hiện khi session `READY`. Preview phải ở origin khác dashboard.
- Lỗi: 401 → `/auth/login?expired=1`; 403 → "Không có quyền" (không đăng xuất); 503 → "Hệ thống tạm thời lỗi".
