# ADR 0005 — Chỉ dùng PostgreSQL, bỏ Redis (hàng đợi job và sự kiện trên Postgres)

- Trạng thái: Accepted (2026-12-02). Thay phần Redis/BullMQ của ADR 0001 và ghi chú phiên trên Redis của ADR 0002.
- Lệch khỏi KIEN_TRUC: mục 0 (kết quả cần tạo, ý 5), 2.5, 3 (sơ đồ và bảng 3.3), 4.1 (thư mục `redis/`, `queue/`), 5 (dòng Queue), 6.1 (bảng `jobs`, cột `queue_job_id`), 10.2 (sơ đồ BullMQ/Redis), 11, 17.1, 17.2 (`REDIS_URL`), 18 (test tích hợp Redis queue), 20 (Phase 0, 1, 4), 21, 22, 23 (phiên bản BullMQ/Redis client), 24.4 và 24.9 (phiên trên Redis).

## Bối cảnh

KIEN_TRUC 2.5 và 11 chọn BullMQ + Redis cho job nền, mục 24.4 định để phiên đăng nhập lên Redis khi chạy nhiều replica. Quy mô thật nhỏ hơn nhiều so với giả định đó: **dưới 10 website mỗi tháng**, tức vài chục job mỗi tháng (clone, analyze, preview, deploy, cleanup).

Với tải này Redis chỉ thêm việc: một service nữa để chạy, theo dõi, sao lưu; trạng thái job nằm ở hai nơi (bảng `jobs` và state nội bộ của BullMQ) phải giữ cho khớp. Bảng `jobs` trong Postgres đã có sẵn và đã là nguồn trạng thái chuẩn cho REST.

## Quyết định

Bỏ hẳn Redis (BullMQ, ioredis). PostgreSQL là service có trạng thái duy nhất, ngoài object storage (MinIO/S3).

### Hàng đợi job = bảng `jobs`

- Cột mới: `payload_json`, `run_at`, `locked_at`, `max_attempts`. Bỏ `queue_job_id`.
- Worker nhận job bằng một câu: `UPDATE jobs SET status = 'RUNNING', locked_at = now(), … WHERE id = (SELECT id FROM jobs WHERE … AND run_at <= now() ORDER BY run_at FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING *`. Hai worker không bao giờ lấy cùng một job.
- Worker hỏi bảng mỗi `JOB_POLL_MS` (mặc định 1000 ms), chạy `WORKER_CONCURRENCY` vòng lặp song song (mặc định 2).
- Retry: tối đa 3 lần (`max_attempts`), backoff mũ `JOB_BACKOFF_MS`·2^(n-1) (mặc định 5s), hẹn lại bằng `run_at`. `NonRetryableJobError` cho FAILED ngay.
- Lease: worker làm mới `locked_at` mỗi lần báo tiến độ và tự động mỗi 1/3 thời hạn lease khi job còn chạy. Job RUNNING có `locked_at` cũ hơn `JOB_LEASE_SECONDS` (mặc định 900) bị coi là worker đã chết: còn lượt thì về RETRYING, hết lượt thì FAILED với mã `LEASE_EXPIRED`.
- Huỷ job = conditional update trạng thái (chỉ khi QUEUED/RETRYING), như trước.
- Dọn preview hết TTL: worker chạy theo timer mỗi `CLEANUP_SWEEP_SECONDS`, việc dọn idempotent. Không còn job lập lịch (repeatable job) cho việc này.

### Sự kiện realtime = `NOTIFY`/`LISTEN`

- Worker gửi `NOTIFY wp_events, '<json>'`; API `LISTEN wp_events` rồi đẩy ra SSE. Thay Redis pub/sub.
- Payload `NOTIFY` giới hạn khoảng 8 KB; sự kiện của mình nhỏ (id, trạng thái, tiến độ). Không nhét dữ liệu lớn vào sự kiện.
- REST `GET /api/v1/jobs/:id` vẫn là nguồn trạng thái chuẩn. Mất sự kiện (API restart, mất kết nối) thì client đọc lại REST.

### Phiên đăng nhập

Giữ nguyên: `SessionStore` trong bộ nhớ, một instance API. Khi cần nhiều instance API thì thêm bảng `sessions` trong Postgres, không dùng Redis.

### Health, env

- `/readyz` chỉ kiểm `database` và `storage`.
- Bỏ env `REDIS_URL`, `QUEUE_PREFIX` (và `REDIS_PORT` của compose). Thêm env worker `JOB_POLL_MS`, `JOB_LEASE_SECONDS`, `JOB_BACKOFF_MS` (mặc định 5000, mốc của backoff mũ).

### Sửa schema theo đúng quy mô (cùng migration)

- CHECK constraint cho các cột trạng thái: `projects`, `templates`, `assets`, `preview_sessions`, `deployments`, `jobs` (`status` và `job_type`). Giá trị khớp enum zod ở `packages/contracts/src/enums.ts` (riêng `assets.status` theo code: `PENDING`, `READY`, `REJECTED`); thêm giá trị enum thì phải sửa CHECK trong migration mới.
- Khoá ngoại ghép `deployments(project_id, manifest_version)` và `preview_sessions(project_id, manifest_version)` trỏ tới `project_manifests(project_id, version)`.
- Partial unique index trên `jobs(project_id, job_type)` khi `status` là QUEUED/RUNNING/RETRYING, áp cho `clone`, `analyze`, `deploy`. Gửi trùng một job đang chạy trả 409.
- Unique `templates(repository_id, adapter_key)`.

Cố ý **không** làm: index để dọn asset PENDING (bảng rất nhỏ), partition hay retention cho `audit_logs`, read replica, cache. Sao lưu: `pg_dump` hằng ngày + sao lưu bucket là đủ.

## Hệ quả

- Bớt một service phải chạy, theo dõi, sao lưu. Job và dữ liệu nghiệp vụ nằm cùng một kho có transaction: tạo bản ghi domain và job trong cùng transaction, không còn lệch giữa DB và queue.
- Ở vài chục job mỗi tháng, chi phí polling không đáng kể (một câu query nhỏ mỗi giây mỗi vòng lặp).
- Đổi lại: job mất khoảng 1 giây mới được nhận; không có dashboard của BullMQ (xem job bằng SQL hoặc `GET /jobs/:id`); phải tự viết retry, lease, backoff (ít code, có test).
- Tài liệu và compose dev không còn Redis (`infra/compose/compose.yaml`).

## Phương án đã cân nhắc

| Phương án | Kết luận |
|---|---|
| Giữ BullMQ + Redis | Bỏ: thêm một service cho tải rất nhỏ, trạng thái job ở hai nơi |
| pg-boss | Bỏ: tạo kho job thứ hai song song bảng `jobs`, có schema riêng của nó |
| SQLite | Bỏ: API và worker là hai process cùng ghi, SQLite không hợp |

## Khi nào xem lại

- Khối lượng tăng nhiều bậc (cỡ hàng nghìn job mỗi giờ), polling hoặc khoá hàng bắt đầu đáng kể.
- Cần nhiều instance API (khi đó trước hết thêm bảng `sessions`; `LISTEN` chạy được trên mỗi instance).
- Cần lập lịch phức tạp, rate limit theo queue, hoặc dashboard job.

Khi đó cân nhắc lại pg-boss hoặc Redis/BullMQ.
