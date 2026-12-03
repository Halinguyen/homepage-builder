import { GameIntroBlock } from "@/components/ui/GameIntroBlock";

/**
 * SECTION/NEWS/NewsBannerSection — banner đầu trang danh sách tin và chi tiết tin
 * (bản gốc: `.section-1` trong News.cshtml / NewsDetail.cshtml).
 *
 * Nội dung là cụm giới thiệu game dùng chung (GameIntroBlock, biến thể "news"):
 * logo game, logo Vplay, slogan, nút xem video. Nằm trên ảnh nền của NewsPageFrame
 * nên không có ảnh nền riêng.
 */
export function NewsBannerSection() {
  return (
    <section data-section="news-banner" className="relative">
      <GameIntroBlock variant="news" />
    </section>
  );
}
