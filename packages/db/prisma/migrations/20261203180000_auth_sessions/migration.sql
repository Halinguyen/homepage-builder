-- Phiên đăng nhập phía BE chuyển từ bộ nhớ sang Postgres (ADR 0005: "khi cần thì thêm bảng phiên trong Postgres, không dùng Redis").
-- Khoá là SHA-256 của cookie `cs_session`; phiên hết hạn được dọn khi tạo phiên mới và khi đọc.

-- CreateTable
CREATE TABLE "auth_sessions" (
    "id_hash" TEXT NOT NULL,
    "sub" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sid" TEXT NOT NULL,
    "id_token" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auth_sessions_pkey" PRIMARY KEY ("id_hash")
);

-- CreateIndex
CREATE INDEX "auth_sessions_sid_idx" ON "auth_sessions"("sid");

-- CreateIndex
CREATE INDEX "auth_sessions_expires_at_idx" ON "auth_sessions"("expires_at");
