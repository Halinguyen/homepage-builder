# Xác thực và phân quyền

Thiết kế đầy đủ: KIEN_TRUC mục 24. Tài liệu này ghi **cách đang chạy trong code**. Khi mâu thuẫn với tài liệu VLIVE IAM, IAM thắng.

## Nguyên tắc

- Không có mật khẩu, bảng credentials, MFA, bảng role trong repo này. IAM lo tất cả.
- Backend là BFF: Authorization Code + PKCE (S256), confidential client. Chỉ xin scope `openid profile email` (không `offline_access`).
- Phiên = cookie `HttpOnly` (`cs_session`, hoặc `__Host-cs_session` khi `COOKIE_SECURE=true`) + bản ghi phía server (chỉ lưu SHA-256 của giá trị cookie). Frontend không giữ token.
- Quyền không đọc từ JWT; luôn hỏi IAM (`/v1/authz/check`), cache tối đa 30 giây.
- Lỗi IAM → 503, không bao giờ thành 403 hoặc cho qua (fail-closed).

## Mỗi request (`modules/auth/auth.guard.ts`)

1. Request đổi dữ liệu phải có `Origin` thuộc `WEB_URL`/`CORS_ORIGINS`, không thì 403.
2. `@Public()` → cho qua.
3. Cookie phiên không có/hết hạn → 401.
4. `GET /v1/sessions/{sid}` ở IAM: phiên SSO hết → xoá phiên cục bộ, 401.
5. `@RequirePermission(action)` → `check`; `allowed=false` → 403.
6. Lỗi mạng/5xx/cấu hình từ IAM → 503.

## Catalog quyền (`apps/api/iam/catalog.json`, đồng bộ bằng `pnpm iam:sync`)

| Action | Route dùng |
|---|---|
| `repository:view` | `GET /repositories`, `GET /templates` |
| `repository:manage` | `POST /repositories`, `POST /templates` |
| `project:view` | GET project/analysis/audit/manifest(s)/assets/jobs/deployments/preview-session, SSE events |
| `project:create` | `POST /projects` |
| `project:update` | clone, `PUT manifest`, upload-session/complete, `POST /jobs/:id/cancel` |
| `project:preview` | `POST preview`, `DELETE preview-sessions/:id` |
| `project:deploy` | `POST deployments`, `POST rollback` |

Vai trò: `viewer` (xem), `editor` (+ tạo/sửa/preview), `admin` (+ deploy, quản lý repository). **Mỗi vai trò phải tự chứa `app:access`** vì một chủ thể chỉ có một vai trò trên một tài nguyên (IAM BB-19). Hiện kiểm quyền trên nút gốc app; phân quyền theo từng project là việc sau (KIEN_TRUC 24.6).

## Cài đặt một môi trường

1. Console IAM → Ứng dụng: tạo app `web`, `redirect_uris` = `IAM_REDIRECT_URI` (khớp từng ký tự), `post_logout_redirect_uris` = `{WEB_URL}/auth/login`, `backchannel_logout_uri` = `<api>/auth/backchannel-logout`, `availability = restricted`, scope `authz:check` + `catalog:write` (admin IAM duyệt).
2. `client_secret` hiện một lần → đặt `IAM_CLIENT_SECRET` qua secret manager.
3. Đặt `IAM_ISSUER`, `IAM_CLIENT_ID` (phải trùng `key` của app), `IAM_REDIRECT_URI`, `WEB_URL`, `CORS_ORIGINS`.
4. `pnpm iam:sync`.
5. Console IAM → Chia sẻ trên app: gán `viewer`/`editor`/`admin`.
6. Đăng nhập thử bằng từng vai trò; `viewer` phải bị 403 khi `POST /projects`.

FE và API phải cùng site (cùng domain đăng ký được). Production bắt buộc `IAM_CLIENT_SECRET` và `IAM_ISSUER` dùng https (kiểm khi khởi động).

## Chưa làm

Phiên dùng chung cho nhiều instance API (hiện trong bộ nhớ, một instance; khi cần thì thêm bảng `sessions` trong Postgres, không dùng Redis, ADR 0005), webhook `authz.changed`, `check` không cache cho deploy (`fresh`), phân quyền theo project, kiểm back-channel logout với IAM thật.
