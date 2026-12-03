-- Sinh ảnh AI cho slot (docs/architecture/ai-image-generation.md): bảng `ai_generations`, cột `assets.source`/`generation_id`,
-- loại job `generate` trong hàng đợi Postgres (ADR 0005).

-- AlterTable
ALTER TABLE "assets" ADD COLUMN     "generation_id" UUID,
ADD COLUMN     "source" TEXT NOT NULL DEFAULT 'upload';

-- CreateTable
CREATE TABLE "ai_generations" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "asset_key" TEXT NOT NULL,
    "job_id" UUID,
    "idempotency_key" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "model" TEXT,
    "prompt" TEXT NOT NULL,
    "final_prompt" TEXT,
    "count" INTEGER NOT NULL,
    "params" JSONB NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'QUEUED',
    "error_code" TEXT,
    "error_message" TEXT,
    "warnings" JSONB NOT NULL DEFAULT '[]',
    "usage_units" DECIMAL(12,4),
    "requested_by" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finished_at" TIMESTAMPTZ(3),

    CONSTRAINT "ai_generations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ai_generations_project_id_asset_key_created_at_idx" ON "ai_generations"("project_id", "asset_key", "created_at" DESC);

-- CreateIndex
CREATE INDEX "ai_generations_project_id_created_at_idx" ON "ai_generations"("project_id", "created_at");

-- CreateIndex
CREATE INDEX "ai_generations_requested_by_created_at_idx" ON "ai_generations"("requested_by", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "ai_generations_project_id_idempotency_key_key" ON "ai_generations"("project_id", "idempotency_key");

-- CreateIndex
CREATE INDEX "assets_generation_id_idx" ON "assets"("generation_id");

-- CreateIndex
CREATE INDEX "assets_source_created_at_idx" ON "assets"("source", "created_at");

-- AddForeignKey
ALTER TABLE "assets" ADD CONSTRAINT "assets_generation_id_fkey" FOREIGN KEY ("generation_id") REFERENCES "ai_generations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_generations" ADD CONSTRAINT "ai_generations_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- CHECK: khớp enum zod trong packages/contracts/src/generations.ts và enums.ts (sửa enum thì thêm migration sửa CHECK).
ALTER TABLE "ai_generations" ADD CONSTRAINT "ai_generations_status_check" CHECK ("status" IN ('QUEUED', 'RUNNING', 'SUCCEEDED', 'FAILED'));
ALTER TABLE "ai_generations" ADD CONSTRAINT "ai_generations_count_check" CHECK ("count" BETWEEN 1 AND 4);
ALTER TABLE "assets" ADD CONSTRAINT "assets_source_check" CHECK ("source" IN ('upload', 'ai'));
ALTER TABLE "jobs" DROP CONSTRAINT "jobs_job_type_check";
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_job_type_check" CHECK ("job_type" IN ('clone', 'analyze', 'preview', 'deploy', 'cleanup', 'generate'));
