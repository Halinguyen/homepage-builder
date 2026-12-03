# Quy ước đặt tên — T037

Theo quy chuẩn chung: [../../STANDARD.md](../../STANDARD.md). File này chỉ ghi bảng ánh xạ riêng của site (bản gốc → tên chuẩn, tên cũ → tên mới).

## 1. Route

| Bản gốc | Route trước chuẩn hoá | Route chuẩn | File |
|---|---|---|---|
| `page/Home.tsx` | `/` | `/` | `src/app/page.tsx` |
| `page/Tintuc.tsx` + `tintuc/Contents.tsx` | `/tintuc` (tab chuyên mục là state, URL không đổi) | `/tin-tuc` (chuyên mục đầu) | `src/app/tin-tuc/page.tsx` |
| (tab chuyên mục) | — | `/tin-tuc/danh-muc/{slug}`, phân trang `?page=N` | `src/app/tin-tuc/danh-muc/[category]/page.tsx` |
| `tintuc/Detail.tsx` | `/tintuc/{slug}` | `/tin-tuc/{slug}` | `src/app/tin-tuc/[slug]/page.tsx` |
| `/rank` (route không tồn tại ở bản gốc) | `/#rank` | `/#section-ranking` (BXH là section trang chủ, không có route riêng) | — |

## 2. Page / Section / Block / Element

### Page (`data-page`)

| Trước | Chuẩn |
|---|---|
| `news` (cả danh sách và chi tiết) | `news-list` (cả `/tin-tuc` và `/tin-tuc/danh-muc/{slug}`) · `news-detail` |

### Section (`data-section`, id = `section-{tên}`)

| Bản gốc | `data-section` | id cũ → id mới | Component |
|---|---|---|---|
| `home/Banner.tsx` | `hero` | `banner` → `section-hero` | `HeroSection` |
| banner đầu trang tin | `news-banner` (trước: `hero`) | — → `section-news-banner` | `NewsBannerSection` (bọc `HeroSection`) |
| `news/News.tsx` (Section 2) | `announcement` | `news` → `section-announcement` | `AnnouncementSection` |
| `home/Rank.tsx` (Section 3) | `ranking` | `rank` → `section-ranking` | `RankingSection` |
| `home/CharSlide.tsx` (Section 4) | `characters` | `char-slide` → `section-characters` | `CharactersSection` |
| `SliderCpn.tsx` (Section 5) | `features` | `slide-landing` → `section-features` | `FeaturesSection` |
| `tintuc/Contents.tsx` | `news-list` (trước: `news-content`) | `content` → `section-news-list` | `NewsContentShell` + `NewsListSection` |
| `tintuc/Detail.tsx` | `news-detail` (trước: `news-content`) | `content` → `section-news-detail` | `NewsContentShell` + `NewsDetailSection` |

### Block (`data-block`)

| Bản gốc / tên cũ | `data-block` chuẩn | Component |
|---|---|---|
| video nền trong `Banner` | `hero-video` | trong `HeroSection` |
| `<picture>` tiêu đề | `hero-title` | trong `HeroSection` |
| thanh nút đáy banner | `hero-download` | trong `HeroSection` |
| `news/NewsMainSlider.tsx` (`news-slider`) | `banner-slider` | `announcement/BannerSliderBlock` |
| `news/NewsDownloadPanel.tsx` (`download-panel`) | `download` | `announcement/DownloadBlock` (cũng dùng ở cột trái trang tin) |
| `news/NewsTabs.tsx` + `news/NewsList.tsx` (`news-tabs` + `news-list`) | `news-tabs` (gộp, gồm element `category-tabs` và `post-list`) | `announcement/NewsTabsBlock` |
| `news/NewsActionButtons.tsx` | `quick-links` | `announcement/QuickLinksBlock` |
| nút tab trong `Rank` | `ranking-tabs` | trong `RankingSection` |
| `<table>` trong `Rank` | `ranking-table` | `ranking/RankingTableBlock` |
| Swiper trong `CharSlide` (`characters-slider`) | `character-slider` | trong `CharactersSection` |
| hàng ảnh thu nhỏ (`characters-picker`) | `character-picker` | trong `CharactersSection` |
| ảnh nhân vật lớn | `character-art` | trong `CharactersSection` |
| tên + mô tả nhân vật | `character-info` | trong `CharactersSection` |
| `#slide-landing` | `features-slider` | trong `FeaturesSection` |
| tab chuyên mục trang tin | `category-tabs` | trong `NewsListSection` |
| danh sách tin | `post-list` | trong `NewsListSection` |
| `components/Pagination.tsx` | `pagination` | `ui/Pagination` |
| breadcrumb | `breadcrumb` | trong `NewsDetailSection` |
| nội dung bài | `post-content` | trong `NewsDetailSection` |
| "Tin khác" | `related-posts` | trong `NewsDetailSection` |
| `layout/HeaderHome.tsx` | `mobile-header`, `mobile-menu` | `layout/MobileNavigation` |
| `layout/FloatHome.tsx` | `side-menu` | `layout/SideMenu` |
| `layout/FooterWrapper.tsx` + `Footer.tsx` | `site-footer` | `layout/SiteFooter` |

### Element (`data-element`)

| Tên cũ (block) | `data-element` chuẩn |
|---|---|
| `ranking-title`, `characters-title`, `features-title` | `section-title` |
| `news-panel` (bảng viền đỏ trang tin) | `content-panel` |
| `news-panel-header` | `content-panel-header` |
| `<li>` mỗi bài | `post-item` |
| `news-list` (trong `news-tabs`) | `post-list` |
| (mới) hàng tab trong `news-tabs` | `category-tabs` |

## 3. Layout / UI / hook / config

| Trước | Chuẩn |
|---|---|
| `ui/ScaleLayout` | `layout/ScaleLayout` |
| `sections/news/Pagination` | `ui/Pagination` |
| `layout/mobile-menu-icons.ts` | `content/mobile-menu-icons.ts` |
| `useHashScroll` | `useScrollToOnReady` |
| `useViewportWidth()` + `useIsDesktopLayout()` | `useViewport()` → `{ width, isDesktop }` |
| `CONTENT_LANGUAGE` | `SDK_LANGUAGE` (env `NEXT_PUBLIC_SDK_LANGUAGE`) |
| `NEWS_CONTENT_ANCHOR`, `withContentAnchor` | `buildSectionAnchor(section, path?)` |
| (mới) | `HOME_PATH`, `buildNewsCategoryPath`, `buildPagePath` |
| `sdk.ranking.getRanking(mode, scope)` | `sdk.ranking.getRanking({ mode, scope })` |
| route mock `posts/[idOrSlug]` | `posts/[slugOrId]` |
| `content/sections.ts` (`HOME_SECTIONS`) | bỏ; id section tự sinh `section-{name}` trong `SectionShell` |
| hằng `SCALE_BASE`, `SCALE_BREAKPOINT` trong `ScaleLayout` | `DESIGN` trong `config/site.config.ts` |

## 4. CSS

| Trước | Chuẩn |
|---|---|
| variant `md:` / `max-md:` | `pc:` / `mb:` |
| variant `lg:` trong hero | `hero-full:` (min-width 1024px) |
| variant `lg:` trong trang tin | `news-wide:` (min-width 1024px) |
| variant `lg:` trong bảng xếp hạng | `ranking-wide:` (min-width 1024px) |
| `xl:` (khai báo, không dùng) | `wide:` (min-width 1921px; chưa có class nào dùng) |
| `text-sm/base/lg/xl` | `fs-14 leading-20` / `fs-16 leading-24` / `fs-18 leading-28` / `fs-20 leading-28` |
| `text-[Npx]` | `fs-N` |
| `brand-orange` · `brand-maroon` · `brand-red` · `hover-orange` | `primary` · `maroon` · `crimson` · `link-hover` |
| `--font-sfu-sydney` + `font-family` cứng trên body | `--font-sans` |
| `.animate-shine` (CSS thô) | `shine-overlay` + `animate-shine` (token `--animate-shine`) |
| `.animate-scale-pulse`, `.animate-floating` | cùng tên, nay sinh từ `--animate-*` trong `@theme` |
| `.scrollbar-red` | `scrollbar-content` |
| `.side-menu-scale`, `.btn-mobile-menu` | cùng tên, chuyển thành `@utility` |
| `#scaleWrapper`, `#transformWrapper` trong `globals.css` | `src/styles/scale-layout.css` |
| rule Swiper của `features-slider` trong `globals.css` | `src/styles/features-slider.css` |

## 5. Asset

| Trước | Sau |
|---|---|
| `images/common/share-thumb.png` | `images/common/img-share.png` |
| `images/home/characters/character-0N/description.webp` | `…/character-0N/info.webp` |
| `mock/site-logo.png` | `mock/config/site-logo.png` |
| `public/favicon/favicon.ico` | `public/favicon.ico` |
| `public/favicon/apple-touch-icon.png` | `public/favicon.png` |
| `public/favicon/{android-chrome-*,favicon-16x16,favicon-32x32,site.webmanifest}` | xoá (không được tham chiếu) |

Chi tiết từng file gốc: [ASSET-MAP.md](ASSET-MAP.md).

## 6. Link động (trường API config → khoá `SiteLink`)

| Trường JSON | `linkKey` | Dùng ở |
|---|---|---|
| `fb_page_link` | `fbPageLink` | menu mobile, side menu, quick-links |
| `fb_group_link` | `fbGroupLink` | menu mobile, side menu |
| `page_payment_url` | `pagePaymentUrl` | hero, side menu, quick-links, menu mobile |
| `page_giftcode_url` | `pageGiftcodeUrl` | quick-links |
| `page_support_url` | `pageSupportUrl` | quick-links |
| `link_choingay` | `linkChoiNgay` | hero (Chơi ngay), download (PC) |
| `download_ios_link` | `downloadIosLink` | hero, side menu, download, header mobile |
| `download_android_link` | `downloadAndroidLink` | hero, side menu, download, header mobile |
| `download_apk_link` | `downloadApkLink` | download, header mobile |
| `site_logo_url` | `siteLogoUrl` (ảnh) | logo header mobile, download, khung QR |

`hasComingSoonAlert` trên `SiteLink` = hành vi `handleClickLink` của bản gốc (chưa có link thì báo "coming soon").
