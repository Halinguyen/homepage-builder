-- Bỏ Redis/BullMQ: bảng `jobs` thành hàng đợi Postgres (payload, run_at, locked_at, max_attempts).
-- Kèm các ràng buộc toàn vẹn cho quy mô nhỏ (< 10 website/tháng): CHECK trạng thái, FK manifest, unique template.

-- Job còn chờ/chạy từ thời BullMQ không có payload trong DB nên không worker nào nhận được nữa: đóng lại.
UPDATE "jobs"
SET "status" = 'FAILED', "error_code" = 'QUEUE_MIGRATED', "error_message" = 'Job tạo trước khi chuyển hàng đợi sang Postgres, không có payload', "finished_at" = now()
WHERE "status" IN ('QUEUED', 'RUNNING', 'RETRYING');

-- DropIndex
DROP INDEX "jobs_status_idx";

-- DropIndex
DROP INDEX "templates_repository_id_idx";

-- AlterTable
ALTER TABLE "jobs" DROP COLUMN "queue_job_id",
ADD COLUMN     "locked_at" TIMESTAMPTZ(3),
ADD COLUMN     "max_attempts" INTEGER NOT NULL DEFAULT 3,
ADD COLUMN     "payload_json" JSONB,
ADD COLUMN     "run_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE INDEX "jobs_status_run_at_idx" ON "jobs"("status", "run_at");

-- CreateIndex
CREATE UNIQUE INDEX "templates_repository_id_adapter_key_key" ON "templates"("repository_id", "adapter_key");

-- AddForeignKey
ALTER TABLE "preview_sessions" ADD CONSTRAINT "preview_sessions_project_id_manifest_version_fkey" FOREIGN KEY ("project_id", "manifest_version") REFERENCES "project_manifests"("project_id", "version") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "deployments" ADD CONSTRAINT "deployments_project_id_manifest_version_fkey" FOREIGN KEY ("project_id", "manifest_version") REFERENCES "project_manifests"("project_id", "version") ON DELETE NO ACTION ON UPDATE CASCADE;


-- CHECK trạng thái: khớp enum zod trong packages/contracts/src/enums.ts (sửa enum thì thêm migration sửa CHECK).
ALTER TABLE "projects" ADD CONSTRAINT "projects_status_check" CHECK ("status" IN ('DRAFT', 'CLONING', 'ANALYZING', 'READY', 'FAILED', 'ARCHIVED'));
ALTER TABLE "templates" ADD CONSTRAINT "templates_status_check" CHECK ("status" IN ('ACTIVE', 'DISABLED'));
-- assets: không có enum zod; REJECTED do API ghi khi file sai MIME/kích thước (assets.service.ts).
ALTER TABLE "assets" ADD CONSTRAINT "assets_status_check" CHECK ("status" IN ('PENDING', 'READY', 'REJECTED'));
ALTER TABLE "preview_sessions" ADD CONSTRAINT "preview_sessions_status_check" CHECK ("status" IN ('QUEUED', 'BUILDING', 'READY', 'FAILED', 'STOPPED', 'EXPIRED'));
ALTER TABLE "deployments" ADD CONSTRAINT "deployments_status_check" CHECK ("status" IN ('QUEUED', 'BUILDING', 'DEPLOYING', 'SUCCEEDED', 'FAILED', 'ROLLED_BACK'));
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_status_check" CHECK ("status" IN ('QUEUED', 'RUNNING', 'RETRYING', 'SUCCEEDED', 'FAILED', 'CANCELED'));
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_job_type_check" CHECK ("job_type" IN ('clone', 'analyze', 'preview', 'deploy', 'cleanup'));

-- Mỗi project chỉ một job clone/analyze/deploy đang chạy (Prisma không biểu diễn được unique index một phần).
CREATE UNIQUE INDEX "jobs_active_project_type_key" ON "jobs" ("project_id", "job_type")
WHERE "status" IN ('QUEUED', 'RUNNING', 'RETRYING') AND "job_type" IN ('clone', 'analyze', 'deploy');
