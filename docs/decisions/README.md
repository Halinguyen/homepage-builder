# Architecture Decision Records

| # | Quyết định | Trạng thái |
|---|---|---|
| [0001](0001-runtime-and-framework-versions.md) | Runtime và phiên bản framework | Accepted (còn mục cần xác nhận) |
| [0002](0002-auth-bff-vlive-iam.md) | Đăng nhập BFF, uỷ quyền cho VLIVE IAM | Accepted |
| [0003](0003-library-choices.md) | Prisma, Zod, oxlint, Vitest, SSE | Accepted |
| [0004](0004-standard-template-adapter.md) | Adapter chung cho template `t0xx` (mỗi template một định nghĩa sinh từ detector) | Accepted |
| [0005](0005-postgres-only-no-redis.md) | Chỉ dùng PostgreSQL: bỏ Redis, hàng đợi job là bảng `jobs`, sự kiện qua `NOTIFY`/`LISTEN` | Accepted |
| [0006](0006-k8s-preview-deploy.md) | Preview hai tầng (overlay lúc chạy + base image theo `buildKey`) và deploy trên Kubernetes (BuildKit rootless, worker gọi K8s API) | Đề xuất |

## Điểm lệch đã biết giữa KIEN_TRUC.md và code

| Mục | KIEN_TRUC | Code |
|---|---|---|
| 23 | Ưu tiên Node.js 26 LTS | `.nvmrc` 20.19.5, `engines >=20.19` (ADR 0001) |
| 24.3, 24.8 | `IAM_CLIENT_ID=clone-studio` | `.env.example` và `env.ts` mặc định `website-platform` |
| 24.6 | Catalog `studio`, `studio:view/update`, vai trò `viewer/operator` | Catalog `project`/`repository`, 7 action, vai trò `viewer/editor/admin` (`apps/api/iam/catalog.json`) |
| 24.10 | `src/auth/`, `docs/AUTH.md` | `apps/api/src/modules/auth/`, `docs/architecture/auth.md` |
| 5 | Jest/Vitest | Vitest |
| 4 | `packages/sdk`, `infra/docker`, `infra/proxy` | Chưa tạo (chưa có use case) |
| 0, 2.5, 3, 4.1, 5, 6.1, 10.2, 11, 17, 18, 20–23, 24.4, 24.9 | BullMQ + Redis cho job, Redis cho phiên, bảng `jobs` có `queue_job_id` | Không có Redis. Job ở bảng `jobs` (`FOR UPDATE SKIP LOCKED`), sự kiện qua `NOTIFY`/`LISTEN`, phiên trong bộ nhớ, sau này bảng `sessions` (ADR 0005) |
| 0, 19.7 | Không dùng Kubernetes ở MVP | **Đề xuất, chưa duyệt:** môi trường thật chạy preview/deploy trên Kubernetes (ADR 0006); máy dev giữ driver `noop`/`docker` |

Đề xuất: coi code là đúng và cập nhật các mục trên của KIEN_TRUC.md cho khớp (riêng hai dòng ADR 0006 chỉ cập nhật sau khi ADR được chấp nhận).
