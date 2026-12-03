# Bảng ánh xạ tên của site T025

Quy ước đặt tên chung: [../../STANDARD.md](../../STANDARD.md). File này chỉ ghi ánh xạ riêng của site
(bản gốc → section, block, link config, route) và bảng đổi tên khi chuẩn hoá.

## Route

| Bản gốc | Route chuẩn | File |
|---|---|---|
| `/` | `/` | `src/app/page.tsx` |
| `/Home/News` | `/tin-tuc` | `src/app/tin-tuc/page.tsx` |
| `/Home/News#{slug}` (tab chuyên mục chọn bằng hash) | `/tin-tuc/danh-muc/{slug}` | `src/app/tin-tuc/danh-muc/[category]/page.tsx` |
| `/tin-tuc/{slug}` | `/tin-tuc/{slug}` | `src/app/tin-tuc/[slug]/page.tsx` |

Bảng xếp hạng nằm trong trang chủ (`#section-ranking`), không có route riêng.

## Section

| Bản gốc | `data-section` | `id` anchor | Component |
|---|---|---|---|
| `#page1` `.section-1` | `hero` | `section-hero` | `HeroSection` |
| `#page2` `.section-2` | `announcement` | `section-announcement` | `AnnouncementSection` |
| `#page3` `.section-3` | `characters` | `section-characters` | `CharactersSection` |
| `#page4` `.section-4` | `features` | `section-features` | `FeaturesSection` |
| `#bang-xep-hang` `.section-5` | `ranking` | `section-ranking` | `RankingSection` |
| `.section-1` (trang tin) | `news-banner` | — | `NewsBannerSection` |
| `.news-section` (trang danh sách) | `news-list` | `section-news-list` | `NewsContentShell` + `NewsListSection` |
| `.news-section` (trang chi tiết) | `news-detail` | `section-news-detail` | `NewsContentShell` + `NewsDetailSection` |

## Block

| Bản gốc | `data-block` | Component |
|---|---|---|
| `.section-1` (slogan) | `hero-title` | trong `ui/GameIntroBlock` |
| `.download-menu` | `download` | `announcement/DownloadBlock` |
| `.swiper-topup` | `banner-slider` | `announcement/BannerSliderBlock` |
| `.section-2 .news-block` | `news-tabs` | `announcement/NewsTabsBlock` |
| `.list-btn-event` | `quick-links` | `announcement/QuickLinksBlock` |
| `.char-img` | `character-art` | trong `CharactersSection` |
| `.char-info` | `character-info` | trong `CharactersSection` |
| `.selectors` | `character-picker` | trong `CharactersSection` |
| `.swiper-feature` | `features-slider` | trong `FeaturesSection` |
| `.table-rank-tab` | `ranking-tabs` | trong `RankingSection` |
| `.table-rank-content` | `ranking-table` | `ranking/RankingTableBlock` |
| `.news-section .news-tab` | `category-tabs` | trong `NewsListSection` |
| `.news-section .news-list` | `post-list` | trong `NewsListSection` |
| `.breadcrumb` | `breadcrumb` | trong `NewsDetailSection` |
| `.news-content` (bài viết) | `post-content` | trong `NewsDetailSection` |
| `.other-news` | `related-posts` | trong `NewsDetailSection` |
| `.menu-top-mobile` | `mobile-header` | `layout/MobileNavigation` |
| `.menu-right-mobile` | `mobile-menu` | `layout/MobileNavigation` |
| `nav.side-menu` | `section-nav` | `layout/SectionNav` |
| `.menu-right` | `side-menu` | `layout/SideMenu` |
| `.logo-age` | `logo-age` | `layout/LogoAge` |
| `footer .menu-bottom` | `footer-nav` | `layout/FooterNav` |
| `[data-vplay-widget=footer]` | `site-footer` | `layout/SiteFooter` |
| `#modal-video` | `video-modal` | `layout/VideoModal` (nút mở: `ui/IntroVideoButton`) |

## Element

| Bản gốc | `data-element` | Nằm trong |
|---|---|---|
| `.container` | `section-inner` | `ui/SectionShell` |
| tiêu đề ảnh của section | `section-title` | `ui/SectionTitle` |
| `.news-title` | `news-heading` | `sections/news/NewsContentShell` |
| `.news-tab` (trang chủ) | `category-tabs` | block `news-tabs` |
| `.news-list` (trang chủ) | `post-list` | block `news-tabs` |

## Link

Bản gốc viết sẵn phần lớn link trong HTML; chỉ fanpage, group và icon app lấy từ API config.

| Loại | Khai báo | Dùng trong component |
|---|---|---|
| Link cố định (tải game, chơi ngay, nạp, giftcode, CSKH, video) | `STATIC_LINKS` trong `src/config/site.config.ts` | `href={STATIC_LINKS.xxx}` |
| Link động: `fb_page_link`, `fb_group_link` | API config | `<SiteLink linkKey="fbPageLink">` |
| Ảnh động: `site_logo_url` (icon app) | API config | `useSiteConfig()?.siteLogoUrl` |

## Đổi tên khi chuẩn hoá theo STANDARD.md

| Loại | Tên cũ | Tên chuẩn |
|---|---|---|
| Route | `/news` | `/tin-tuc` |
| Route | `/news#{slug}` (hash) | `/tin-tuc/danh-muc/{slug}` |
| `data-page` | `news` | `news-list` / `news-detail` |
| `data-section` | `news-content` | `news-list` / `news-detail` |
| id anchor | `bang-xep-hang` | `section-ranking` |
| id anchor (mới) | — | `section-news-list` / `section-news-detail` |
| `data-block` | `top-slider` | `banner-slider` |
| `data-block` | `news-list` (khung trang danh sách), `news-detail` (khung trang chi tiết) | bỏ (đã là `data-section`) |
| `data-block` (bổ sung) | — | `post-content`, `hero-title` |
| `data-element` | `news-tabs`, `news-list` (trong khối tin trang chủ, chỉ là chú thích) | `category-tabs`, `post-list` |
| Component | `announcement/TopSliderBlock` | `announcement/BannerSliderBlock` |
| Component | `ui/IntroVideoButton` (nút + popup) | `ui/IntroVideoButton` (nút) + `layout/VideoModal` (popup) |
| Component | (nằm trong `SiteFooter`) | `layout/FooterNav` |
| Component | (nằm trong `NewsPageFrame`) | `sections/news/NewsBannerSection`, `sections/news/NewsContentShell` |
| Prop | `NewsPageFrame titleVariant="list" \| "detail"` | `NewsPageFrame page="news-list" \| "news-detail"` |
| `urls.ts` | `RANKING_ANCHOR_PATH`, chuỗi `"/"` viết tay | `buildSectionAnchor("ranking", HOME_PATH)`, `HOME_PATH` |
| `urls.ts` | `buildNewsDetailPath(slug)`, `buildNewsCategoryPath(slug)` → hash | `buildNewsDetailPath(post)`, `buildNewsCategoryPath(slugOrId)` → `/tin-tuc/danh-muc/{slug}` |
| SDK | `news.getPostById`, `news.getPostDetail`, `news.getRelatedPosts`, `slides.getSlides` | bỏ (site không dùng); dùng `news.getPost(slugOrId)` |
| SDK | `ranking.getRanking(mode, scope, limit)` | `ranking.getRanking({ mode, scope, limit })` |
| Token màu | `--color-highlight` | `--color-link-hover` |
| Token màu (bổ sung) | `#fff`, `#979797` ghi cứng trong `scrollbar-news`; `#000` ở `body` | `--color-scroll-track`, `--color-scroll-thumb`, `--color-body` |
| Variant | `phone:` | `modal-phone:` (chỉ popup `video-modal`) |
| CSS | `fs-*`, `lh-*` dùng `calc(var(--spacing) * …)` | `--spacing(--value(number))` |
