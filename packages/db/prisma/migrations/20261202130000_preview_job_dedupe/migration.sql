-- Chống bấm preview trùng: mỗi project tối đa MỘT job `preview` đang hoạt động (QUEUED/RUNNING/RETRYING).
-- `jobs_active_project_type_key` (migration 20261202090000_postgres_queue) chỉ áp cho clone/analyze/deploy.
-- Dùng index RIÊNG cho preview để Phase 7 (k8s-preview-deploy.md mục 3.2: "gộp, bản mới nhất thắng",
-- 1 job chờ + 1 job chạy) chỉ cần thay index này, không đụng ràng buộc của clone/analyze/deploy.

-- 1) DB đã có thể có job preview trùng (bấm hai lần trước migration này): giữ job MỚI NHẤT mỗi project,
--    các job còn lại chuyển CANCELED với mã SUPERSEDED. Phiên preview của các job đó (còn QUEUED/BUILDING)
--    chuyển STOPPED, vì job của nó sẽ không bao giờ chạy nữa. Worker gặp phiên STOPPED thì bỏ qua (idempotent).
WITH ranked AS (
  SELECT "id",
         "payload_json" ->> 'previewSessionId' AS "session_id",
         row_number() OVER (PARTITION BY "project_id" ORDER BY "created_at" DESC, "id" DESC) AS "rn"
  FROM "jobs"
  WHERE "job_type" = 'preview' AND "status" IN ('QUEUED', 'RUNNING', 'RETRYING') AND "project_id" IS NOT NULL
),
superseded AS (
  UPDATE "jobs" AS j
  SET "status" = 'CANCELED',
      "error_code" = 'SUPERSEDED',
      "error_message" = 'Đã có yêu cầu preview mới hơn cho project này',
      "finished_at" = now(),
      "locked_at" = NULL
  FROM ranked AS r
  WHERE j."id" = r."id" AND r."rn" > 1
  RETURNING r."session_id"
)
UPDATE "preview_sessions" AS s
SET "status" = 'STOPPED'
FROM superseded AS x
WHERE s."id"::text = x."session_id" AND s."status" IN ('QUEUED', 'BUILDING');

-- 2) Ràng buộc: API trả 409 kèm job đang chạy; index này là chốt chặn cuối khi hai request đua nhau.
CREATE UNIQUE INDEX "jobs_active_preview_key" ON "jobs" ("project_id")
WHERE "job_type" = 'preview' AND "status" IN ('QUEUED', 'RUNNING', 'RETRYING');
