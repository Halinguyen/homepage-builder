/**
 * CONTENT/SECTIONS — danh mục section của trang chủ.
 *
 * QUY ƯỚC ĐẶT TÊN (xem docs/NAMING.md):
 *   bản gốc            -> tên chuẩn hoá  -> component
 *   #page1             -> hero           -> HeroSection
 *   #page2             -> announcement   -> AnnouncementSection  (Tin tức Sự kiện)
 *   #page3             -> characters     -> CharactersSection    (MêTa Tướng)
 *   #page4             -> features       -> FeaturesSection      (MêTa Đặc Sắc)
 *   #bang-xep-hang     -> ranking        -> RankingSection       (Xếp Hạng MêTa)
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
