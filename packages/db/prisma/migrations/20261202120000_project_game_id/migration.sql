-- Project gắn với một game trên VPlay Hub CMS (`GAMEHUBID` của template). Nullable: project cũ và project
-- chưa chọn game dùng dữ liệu mẫu (NEXT_PUBLIC_API_MODE=mock). Kiểm tra id có thật nằm ở API, không ở DB.

-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "game_id" TEXT;
