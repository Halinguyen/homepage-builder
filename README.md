# Website Platform

Nền tảng clone và tuỳ biến website từ source repository: manifest-driven, template adapter, preview cô lập.
Thiết kế gốc: [`KIEN_TRUC.md`](../docs/KIEN_TRUC.md). Tài liệu trong repo: [`docs/`](docs/README.md).

> Tiến độ chi tiết, việc tiếp theo và nhật ký: [`docs/PROGRESS.md`](docs/PROGRESS.md).
>
> Trạng thái: **base**. Preview runtime hiện là driver `noop` (không chạy source thật). Docker runtime và deploy thật thuộc Phase 7–8 của KIEN_TRUC mục 20.

## Cấu trúc

| Đường dẫn | Vai trò |
|---|---|
| `apps/api` | NestJS REST + SSE, BFF đăng nhập (VLIVE IAM) |
| `apps/worker` | NestJS application context, nhận job từ bảng `jobs` trong Postgres (clone, analyze, preview, deploy, cleanup) |
| `apps/web` | Next.js (App Router) dashboard + editor |
| `packages/contracts` | Zod schema, enum, event/queue payload, danh sách action dùng chung FE/BE |
| `packages/manifest` | Manifest schema, validate, migration, CSS policy, `TemplateAdapter` + contract test |
| `packages/db` | Prisma schema, migration, client, repository job |
| `packages/config` | tsconfig dùng chung |
| `packages/live-edit-bridge` | Sửa trực tiếp: script cầu nối chạy trong trang template (postMessage với editor) + dev proxy (`docs/architecture/live-edit.md`) |
| `templates/example-template` | Adapter mẫu + fixture source |
| `infra/compose` | Docker Compose dev: PostgreSQL |

## Yêu cầu

- Node.js >= 20.19 (`.nvmrc`: 20.19.5), pnpm (`packageManager` trong `package.json`).
- Docker cho PostgreSQL. Không cần Redis (ADR 0005). Object storage là S3 thật (điền `OBJECT_STORAGE_*` trong `.env`), không có MinIO.
- VLIVE IAM chạy được (mặc định `http://localhost:8480`) nếu muốn đăng nhập thật.

## Chạy local

```bash
pnpm install
cp .env.example .env            # chỉnh IAM_CLIENT_SECRET (xem docs/architecture/auth.md)
cp .env.test.example .env.test  # env cho test (DB test riêng trên Docker, S3 ghi vào thư mục test)
pnpm compose:up                 # postgres
pnpm db:migrate                 # prisma migrate deploy
pnpm dev                        # api :3000, web :7000, worker
```

API và worker đều tự nạp `.env` ở gốc repo (biến đã có trong môi trường không bị ghi đè; production/K8s không cần file này). Web đọc `NEXT_PUBLIC_*` từ `apps/web/.env.local`. Máy dev chưa có API danh sách game của VPlay Hub thì đặt `VPLAY_HUB_MODE=fake` + `VPLAY_HUB_FAKE_GAMES=35` (cấm ở production, xem `docs/architecture/hub-integration.md`).

Sinh ảnh bằng AI (nút "Tạo bằng AI" trên thẻ slot ảnh): đặt `AI_IMAGE_KEY` (Google Gemini) trong `.env` rồi khởi động lại worker; chỉ worker đọc key. Không có key thì worker dùng driver `noop` (ảnh màu đặc đúng cỡ slot, không tốn tiền). Tuỳ chọn: `AI_IMAGE_PROVIDER`, `AI_IMAGE_MODEL` (mặc định `gemini-2.5-flash-image`), `AI_IMAGE_TIMEOUT_MS`, `AI_IMAGE_RETENTION_DAYS`; hạn mức ở API: `AI_IMAGE_QUOTA_USER_PER_DAY`, `AI_IMAGE_QUOTA_PROJECT_PER_DAY`. Người dùng cần quyền `project:generate` (đã có trong `apps/api/iam/catalog.json`, chạy `pnpm iam:sync` sau khi sửa catalog). Xem `docs/architecture/ai-image-generation.md`.

Kiểm tra: `GET http://localhost:3000/healthz` (liveness), `GET http://localhost:3000/readyz` (database + storage).

## Lệnh

| Lệnh | Việc |
|---|---|
| `pnpm lint` | oxlint |
| `pnpm typecheck` | `tsc --noEmit` mọi package |
| `pnpm test` | unit test (vitest); `@wp/worker` và `@wp/db` tự chạy với `.env.test` (cần stack test đang bật) |
| `pnpm test:infra:up` / `test:infra:down` | bật/tắt Postgres :55470 cho test (tmpfs, `down` xoá dữ liệu) |
| `pnpm test:db:migrate` | chạy migration trên DB test |
| `pnpm test:e2e` | e2e API với IAM giả (`apps/api/test/fake-iam.ts`) trên DB test |
| `pnpm build` | build toàn bộ qua turbo |
| `pnpm db:generate` / `db:migrate` | sinh Prisma client / chạy migration |
| `pnpm --filter @wp/db migrate:dev` | tạo migration mới khi sửa `schema.prisma` |
| `pnpm iam:sync` | đồng bộ `apps/api/iam/catalog.json` lên VLIVE IAM |
| `pnpm compose:down` | dừng hạ tầng dev |
| `pnpm --filter @wp/standard-template-adapter generate` | sinh lại `definitions/*.json` của 8 template `t0xx` khi template hoặc detector đổi |

## Debug nhanh

- API không khởi động: lỗi env in danh sách biến sai (`apps/api/src/config/env.ts`).
- `/auth/login` trả 503: `IAM_CLIENT_SECRET` trống hoặc IAM không với tới được; xem log `VLIVE IAM không dùng được: …`.
- Job đứng ở `QUEUED`: worker chưa chạy, hoặc API và worker trỏ tới hai `DATABASE_URL` khác nhau. Xem trực tiếp bảng `jobs` (`status`, `run_at`, `attempts`, `locked_at`).
- Job RUNNING mãi: worker chết giữa chừng; sau `JOB_LEASE_SECONDS` job tự về RETRYING hoặc FAILED `LEASE_EXPIRED`.
- `/readyz` 503: response cho biết thành phần nào `fail` (database, storage).
- Bấm preview/clone/deploy trả 409: đã có job cùng loại đang chờ hoặc chạy; `details.activeJob` chỉ ra job đó (preview: `details.reason = PREVIEW_IN_PROGRESS`).
- Ô chọn game báo "Chưa kết nối được danh sách game từ Hub" (`GET /api/v1/hub/games` 503): Hub chưa có endpoint danh sách game theo người dùng; dev dùng `VPLAY_HUB_MODE=fake`.
- `pnpm test` của worker/db báo thiếu `.env.test`: copy từ `.env.test.example`, rồi `pnpm test:infra:up && pnpm test:db:migrate`.
- Generation AI FAILED `PROVIDER_REJECTED` (vd. `Gemini HTTP 400 INVALID_ARGUMENT: API key not valid`): key sai/hết hạn hoặc model không có; không retry. `CONTENT_REJECTED`: provider chặn nội dung prompt. Job đứng `QUEUED`: worker chưa chạy. Nút "Tạo bằng AI" không hiện: thiếu quyền `project:generate`, hoặc slot có chữ (`title-`/`text-`/`btn-`), video, chưa có kích thước.
- Editor vẫn hiện key slot thay vì tên, không có gợi ý gộp: project được phân tích bằng detector cũ, chạy lại `analyze`.

## Quy tắc cần nhớ

Không tự làm đăng nhập; không chạy source khách trong API/web; không sửa source gốc (pin commit SHA); không lưu binary hay secret trong DB/manifest/log. Danh sách đầy đủ ở KIEN_TRUC mục 0 và 19.

Kiến trúc tóm tắt: web (Next.js) -> API (NestJS, BFF đăng nhập VLIVE IAM) -> PostgreSQL + object storage (S3). Không có Redis: job nằm ở bảng `jobs` (worker nhận bằng `FOR UPDATE SKIP LOCKED`), sự kiện worker -> API -> SSE đi qua `NOTIFY`/`LISTEN` (ADR 0005). Quy mô thiết kế: dưới 10 website mỗi tháng.

## Object storage (asset upload)

Dev và test đều dùng S3 thật (không còn MinIO). Đặt trong `.env` (không commit): `OBJECT_STORAGE_ENDPOINT`, `OBJECT_STORAGE_REGION`, `OBJECT_STORAGE_BUCKET`, `OBJECT_STORAGE_ACCESS_KEY`, `OBJECT_STORAGE_SECRET_KEY`, và tuỳ chọn `OBJECT_STORAGE_ROOT_FOLDER` (thư mục gốc trong bucket, vd `homepage-builder`; mọi key được thêm tiền tố này). Trình duyệt PUT trực tiếp lên S3 bằng URL ký sẵn (API chỉ ký, file không đi qua API), nên endpoint cần CORS và HTTPS khi chạy production. Test ghi vào `OBJECT_STORAGE_ROOT_FOLDER` riêng trong `.env.test` (`<root>/_test/`), dọn tay khi cần. Đăng ký template vào DB dev: `node --env-file=.env scripts/seed-templates.mjs`.
