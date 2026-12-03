/**
 * CONTENT/SECTIONS — danh mục section của site.
 *
 * QUY ƯỚC ĐẶT TÊN (xem docs/NAMING.md):
 *   bản gốc (id / component)        -> tên chuẩn hoá -> component
 *   #banner / Banner-page.tsx       -> hero          -> HeroSection
 *   #new    / New-page.tsx          -> news          -> NewsSection
 *   #art    / Art-page.tsx          -> characters    -> CharactersSection  (Giới Thiệu Tướng)
 *   #rank   / Rank-page.tsx         -> ranking       -> RankingSection
 *   #slide  / Slides-page.tsx       -> gallery       -> GallerySection     (Hình Ảnh Đặc Sắc)
 *   #banner / (hero dùng lại)       -> news-banner   -> NewsBannerSection  (đầu trang tin)
 *   #new    / tintuc/Contents.tsx   -> news-list     -> NewsListSection    (trang /tin-tuc)
 *   #new    / tintuc/NewsDetail.tsx -> news-detail   -> NewsDetailSection  (trang /tin-tuc/{slug})
 *
 * `id` là thuộc tính id trên thẻ <section> (đích cuộn của menu, dạng "#section-...").
 */
export const SECTION_IDS = {
  hero: "section-hero",
  news: "section-news",
  characters: "section-characters",
  ranking: "section-ranking",
  gallery: "section-gallery",
  newsBanner: "section-news-banner",
  newsList: "section-news-list",
  newsDetail: "section-news-detail",
} as const;
