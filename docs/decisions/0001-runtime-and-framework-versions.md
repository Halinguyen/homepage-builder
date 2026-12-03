# ADR 0001 — Runtime và phiên bản framework

> Phần Redis/BullMQ đã thay bởi ADR 0005.

- Trạng thái: Accepted, kèm mục cần xác nhận
- Ngày ghi: 2026-12-01 (phiên bản lấy từ `package.json` và lockfile tại thời điểm này)

## Bối cảnh

KIEN_TRUC mục 23 yêu cầu pin phiên bản chính xác, commit lockfile, không dùng `latest`/prerelease, và ghi lại lựa chọn ở đây.

## Quyết định

Pin chính xác (`.npmrc`: `save-exact=true`, `engine-strict=true`); `pnpm-lock.yaml` được commit.

| Thành phần | Phiên bản |
|---|---|
| Node.js | `.nvmrc` 20.19.5; `engines.node >=20.19` |
| pnpm | 12.25.1 (`packageManager`) |
| TypeScript | 6.0.3 |
| NestJS (common/core/platform-express) | 12.6.3; `@nestjs/bullmq` 12.0.2; CLI 12.0.15 |
| Next.js / React | 16.4.6 / 19.3.1 |
| Tailwind CSS | 4.3.5 |
| Prisma / adapter-pg / pg | 7.10.1 / 7.10.1 / 8.23.1 |
| PostgreSQL (compose dev) | 17-alpine |
| Redis (compose dev) | 7-alpine (`noeviction`, AOF) |
| BullMQ / ioredis | 6.7.10 / 6.1.0 |
| Zod | 4.6.7 |
| jose | 6.2.19 |
| TanStack Query / Zustand / React Hook Form | 5.108.4 / 5.1.0 / 7.92.0 |
| Vitest / Turborepo / oxlint / Prettier | 4.1.12 / 2.11.13 / 1.95.0 / 3.10.1 |
| AWS SDK S3 và presigner | 3.1182.0 |

Ngoại lệ: `pnpm-workspace.yaml` có `minimumReleaseAgeExclude` cho các gói `@aws-sdk/*` và `jose@6.2.19` (bản mới hơn ngưỡng tuổi tối thiểu của pnpm).

## Cần xác nhận

1. **Node 26 và 20.19.** KIEN_TRUC ưu tiên Node 26 LTS; repo đang dùng 20.19.5 và lý do chưa được ghi lại. Cần kiểm tra framework và native dependency (Prisma engines, sharp, msgpackr-extract) có hỗ trợ Node 26 không, rồi nâng hoặc ghi lý do giữ 20.19 tại đây.
2. Chưa có link release notes và ngày kiểm tra registry cho từng gói; bổ sung ở lần bump tới.
3. Không còn MinIO trong compose (2026-12-03): image MinIO không còn pull công khai, nên dev/test dùng thẳng S3 thật (bucket dùng chung, thư mục gốc `OBJECT_STORAGE_ROOT_FOLDER`; test dùng thư mục `_test`). Upload là PUT trực tiếp bằng presigned URL.
