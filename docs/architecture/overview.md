# Kiến trúc tổng quan (theo code hiện tại)

Modular Monolith + Manifest-driven + Template Adapter + Isolated Preview Runtime. Chi tiết lý do: KIEN_TRUC mục 2.

```text
Browser -> Next.js (apps/web) -> NestJS API (apps/api) -> PostgreSQL / S3
                                      |                     ^   |
                                      +-- ghi bảng jobs ----+   +-- LISTEN wp_events (SSE)
                                                            |
                                      Worker (apps/worker) -+ nhận job (SKIP LOCKED), NOTIFY -> Adapter -> Preview runtime
Browser -> VLIVE IAM (đăng nhập)   API <-> VLIVE IAM (OIDC, /v1/authz, /v1/sessions)
```

## Ranh giới

- **Control plane** (`api`, `web`): metadata, manifest, phiên, kiểm quyền, enqueue. **Không** chạy source website.
- **Execution plane** (`worker` + runtime): clone, analyze, build, preview, deploy. Worker không nhận cookie/token người dùng; payload chỉ mang `requestedBy` = `sub` IAM để audit.
- Boundary có thể thay implementation (chỉ ở các chỗ này): `ObjectStorage` (`packages/storage`; API và worker cùng dùng), `TemplateSource` (worker, đọc source template cho `analyze`), adapter template (`templates/example-template`; mọi `t0xx` dùng `packages/standard-template-adapter`, ADR 0004; đăng ký ở `apps/api/src/modules/templates/adapter-registry.ts`), `GitProvider`, `PreviewRuntime`, `DeployTarget` (`apps/worker/src/infrastructure`), `SessionStore` (auth).

## Module API (`apps/api/src/modules`)

`auth`, `repositories`, `templates`, `projects`, `manifests`, `assets`, `slots` (đọc kết quả nhận diện asset + manifest, dựng `/slots`), `preview`, `deployments`, `jobs`, `events`, `audit`, `health`; `hub` (danh sách game người dùng được làm website `GET /hub/games`, kiểm game qua Hub CMS; bản HTTP chờ Hub cung cấp endpoint, dev dùng `VPLAY_HUB_MODE=fake`; xem `architecture/hub-integration.md`), `slots` còn có nhóm slot đã gộp (`/projects/:id/slot-groups`). Hạ tầng: `database`, `queue` (ghi job vào bảng `jobs`), `storage` (implementation ở `packages/storage`, dùng chung với worker), `events`, `observability`. Module này không đọc repository nội bộ của module khác; đi qua service.

## Dữ liệu (`packages/db/prisma/schema.prisma`)

Bảng: `repositories`, `templates`, `projects`, `project_manifests`, `assets`, `preview_sessions`, `deployments`, `jobs`, `audit_logs`. Postgres là service có trạng thái duy nhất ngoài object storage. Cột trạng thái có CHECK khớp enum ở `packages/contracts/src/enums.ts`; `deployments` và `preview_sessions` có khoá ngoại ghép `(project_id, manifest_version)` tới `project_manifests(project_id, version)`; `templates` unique `(repository_id, adapter_key)`. Sao lưu: `pg_dump` hằng ngày + sao lưu bucket. `projects.game_id` (nullable) là game trên VPlay Hub, chỉ nhận game nằm trong danh sách Hub cho phép người tạo. Không có bảng người dùng/credential: `created_by`, `actor_id`, `requested_by` lưu `sub` IAM dạng text, không khoá ngoại.

- Manifest là snapshot bất biến, unique `(project_id, version)`, ghi bằng `PUT /manifest` kèm `expectedVersion` (xung đột → 409 `VERSION_CONFLICT`).
- Manifest có field optional `slotGroups` (nhóm slot đã gộp: thay ảnh một thành viên áp cho cả nhóm; xem `architecture/asset-detection.md` mục 8).
- Project pin `source_commit_sha`. Asset chỉ giữ metadata + `object_key`; binary ở object storage.

## Manifest và adapter (`packages/manifest`)

`schema.ts` (schemaVersion), `validate.ts`, `migrations.ts`, `css-policy.ts` (chặn `@import`, `url(...)` ngoài policy), `adapter.ts` (interface `TemplateAdapter`: `analyze`, `validateManifest`, `apply`), `adapter-contract.ts` (bộ contract test mọi adapter phải qua). Adapter mẫu: `templates/example-template`. Adapter không truy cập DB.

## Job

Không có Redis (ADR 0005). Hàng đợi là bảng `jobs` trong Postgres; loại job: `clone`, `analyze`, `preview`, `deploy`, `cleanup` (`packages/contracts/src/queue.ts`). Worker hỏi bảng mỗi `JOB_POLL_MS` (mặc định 1000 ms), chạy `WORKER_CONCURRENCY` vòng lặp (mặc định 2), nhận job bằng `UPDATE … WHERE id = (SELECT … FOR UPDATE SKIP LOCKED LIMIT 1)`. Retry tối đa 3 lần (`max_attempts`), backoff mũ `JOB_BACKOFF_MS`·2^(n-1) (mặc định 5s) qua `run_at`; `NonRetryableJobError` cho lỗi validation/template không hỗ trợ (FAILED ngay). Lease: job RUNNING có `locked_at` (làm mới khi báo tiến độ và mỗi 1/3 thời hạn lease) cũ hơn `JOB_LEASE_SECONDS` (mặc định 900) về RETRYING, hoặc FAILED `LEASE_EXPIRED` nếu hết lượt. Dọn preview hết TTL chạy theo timer trong worker mỗi `CLEANUP_SWEEP_SECONDS`. Mỗi project chỉ có một job `clone`/`analyze`/`deploy` đang chờ hoặc chạy cho mỗi loại (`jobs_active_project_type_key`) và một job `preview` (`jobs_active_preview_key`); gửi trùng trả 409 kèm `details.activeJob`. Bấm preview tạo phiên + job trong một transaction có khoá project nên không nhân đôi phiên. Trạng thái job (`jobs.status`): `QUEUED → RUNNING → SUCCEEDED | RETRYING → FAILED`, `QUEUED/RETRYING → CANCELED`; tách khỏi trạng thái domain của project. Worker cập nhật bằng conditional update (`packages/db/src/jobs.ts`).

Sự kiện: worker `NOTIFY wp_events`, API `LISTEN` rồi đẩy ra SSE (payload nhỏ, giới hạn khoảng 8 KB). Nguồn trạng thái chuẩn là REST (`GET /api/v1/jobs/:id`); SSE chỉ là thông báo.

## Preview

Driver hiện có: `noop` (cấp `runtimeId` giả để chạy được toàn bộ vòng đời queue → trạng thái → URL → TTL → cleanup). **Không phục vụ preview thật.** Driver `docker` (non-root, giới hạn CPU/RAM/PID, egress deny, không mount `docker.sock`, build trong sandbox) là Phase 7. Môi trường thật dự kiến chạy trên Kubernetes với preview hai tầng (đề xuất, ADR 0006, `architecture/k8s-preview-deploy.md`). Khi build preview/deploy, worker ghi env cho template theo `projects.game_id` (`NEXT_PUBLIC_API_MODE=real`, `HUB_API_URL`, `GAMEHUBID`, ...; không có game thì `mock`) — các biến này nhúng lúc build, đổi game phải build lại.

## Frontend (`apps/web/src`)

Feature-first: `features/*` (hooks TanStack Query), `stores/*` (Zustand: UI/auth), `components/{ui,layout,editor,auth}`, `lib/api.ts` (fetch `credentials: "include"`, xử lý 401/403/503 tập trung), `lib/permission/*` (chỉ ẩn/hiện UI). Server state ở TanStack Query, không sao chép vào Zustand.

Màn "Sửa trực tiếp" (`/editor/:id/visual`) nhúng trang template đang chạy trong iframe ở origin riêng, nói chuyện qua `postMessage` với script cầu nối của `packages/live-edit-bridge` (dev proxy chèn vào trang; production chờ preview runtime Phase 7). Web không chạy source template. Xem `architecture/live-edit.md`. Slot hiện theo tên `{section} {NN} - {tên asset}`, ảnh dự phòng có badge riêng, vùng render từ API (`data-api-source`) không chọn/thả được, slot trong nhóm đã gộp được tô cùng nhau.

## Chưa làm (so với KIEN_TRUC mục 20)

Preview runtime Docker + reverse proxy + TTL thật (Phase 7), deploy thật + rollback (Phase 8), `packages/sdk`, `infra/docker`, `infra/proxy`, OpenTelemetry exporter, phiên dùng chung cho nhiều instance API (bảng `sessions` khi cần, ADR 0005), phân quyền theo từng project. Xem thêm `architecture/auth.md`.
