# ADR 0002 — Đăng nhập BFF, uỷ quyền hoàn toàn cho VLIVE IAM

> Phần Redis/BullMQ đã thay bởi ADR 0005 (nhiều replica API thì lưu phiên ở bảng `sessions` trong Postgres).

- Trạng thái: Accepted. Chi tiết: KIEN_TRUC mục 24, `../architecture/auth.md`.

## Quyết định

- Không tự làm đăng nhập, mật khẩu, MFA, bảng role. Backend NestJS là BFF dùng Authorization Code + PKCE S256 với VLIVE IAM.
- Phiên là cookie HttpOnly + bản ghi phía server; token IAM không tới trình duyệt.
- Quyền luôn hỏi IAM (`/v1/authz/check`), không đọc từ JWT; cache tối đa 30 giây.
- IAM lỗi → 503 (fail-closed), không gộp vào 403.
- `SessionStore` là abstract; bản chạy thật là `PgSessionStore` (bảng `auth_sessions`, khoá SHA-256 của cookie, từ 2026-12-03). `MemorySessionStore` chỉ cho unit test.

## Hệ quả

- Phiên nằm trong Postgres nên API khởi động lại hay chạy nhiều replica không mất phiên (không dùng Redis, ADR 0005).
- FE và API phải cùng site (cookie `SameSite=Lax`).
- Thu hồi quyền có hiệu lực trong khoảng 35 giây.
- Mọi vai trò trong catalog phải tự chứa `app:access`.
