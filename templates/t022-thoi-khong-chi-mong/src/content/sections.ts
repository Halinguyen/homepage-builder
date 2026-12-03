/**
 * CONTENT/SECTIONS — danh mục section của trang chủ.
 *
 * QUY ƯỚC ĐẶT TÊN (xem docs/NAMING.md):
 *   bản gốc            -> tên chuẩn hoá   -> component
 *   #section1          -> hero            -> HeroSection
 *   #section2          -> announcement    -> AnnouncementSection (slider, tải game, tin tức, link nhanh)
 *   #section3          -> characters      -> CharactersSection   (9 môn phái)
 *   #section4          -> features        -> FeaturesSection     (slider đặc sắc)
 *   #bang-xep-hang     -> ranking         -> RankingSection      (bảng xếp hạng)
 *
 * `id` là thuộc tính id trên thẻ <section> (đích của anchor "#section-...").
 */
export const HOME_SECTIONS = {
  hero: { id: "section-hero" },
  announcement: { id: "section-announcement" },
  characters: { id: "section-characters" },
  features: { id: "section-features" },
  ranking: { id: "section-ranking" },
} as const;

export type HomeSectionKey = keyof typeof HOME_SECTIONS;
