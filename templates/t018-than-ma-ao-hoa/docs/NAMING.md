# Quy ước đặt tên — T018

Theo quy chuẩn chung: [../../STANDARD.md](../../STANDARD.md). File này chỉ ghi bảng ánh xạ riêng của site (bản gốc → tên chuẩn, tên cũ → tên mới).

## 1. Route

| Bản gốc | Route trước chuẩn hoá | Route chuẩn | File |
|---|---|---|---|
| `app/page.tsx` | `/` | `/` | `src/app/page.tsx` |
| `app/tin-tuc/[slug]` (danh sách theo chuyên mục) | `/tin-tuc/{slug-chuyên-mục}` | `/tin-tuc` (chuyên mục đầu) | `src/app/tin-tuc/page.tsx` |
| (như trên) | `/tin-tuc/{slug-chuyên-mục}` | `/tin-tuc/danh-muc/{slug}`, phân trang `?page=N` | `src/app/tin-tuc/danh-muc/[category]/page.tsx` |
| `app/detail-post/[slug]` | `/detail-post/{slug}` | `/tin-tuc/{slug}` | `src/app/tin-tuc/[slug]/page.tsx` |
| `app/rank/page.tsx` | `/rank` | `/bang-xep-hang` | `src/app/bang-xep-hang/page.tsx` |

Mọi đường dẫn dựng qua `src/lib/urls.ts` (`HOME_PATH`, `NEWS_LIST_PATH`, `RANKING_PATH`, `buildNewsCategoryPath`, `buildNewsDetailPath`, `buildPagePath`, `buildSectionAnchor`).

## 2. Page / Section / Block / Element

### Page (`data-page`)

| Route | `data-page` |
|---|---|
| `/` | `home` |
| `/tin-tuc`, `/tin-tuc/danh-muc/{slug}` | `news-list` |
| `/tin-tuc/{slug}` | `news-detail` |
| `/bang-xep-hang` | `ranking` |

### Section (`data-section`, id = `section-{tên}`)

| Bản gốc | `data-section` | id cũ → id mới | Component |
|---|---|---|---|
| `components/Banner` | `hero` | `section-hero` (giữ) | `HeroSection` |
| banner đầu trang tin (cùng `Banner`) | `news-banner` (trước: `hero`) | `section-hero` → `section-news-banner` | `NewsBannerSection` (bọc `HeroSection`) |
| `components/SlideMain` | `characters` | — | `CharactersSection` (+ `CharactersDesktop`, `CharactersMobile`) |
| `components/SlideDacSac` | `features` | — | `FeaturesSection` |
| `components/News` | `news` | — | `NewsSection` |
| `components/NewsPage` | `news-list` | — → `section-news-list` | `NewsListSection` |
| `components/DetailPost` | `news-detail` | `section-news-detail` (giữ) | `NewsDetailSection` |
| `app/rank/page` | `ranking` | `section-ranking` (giữ) | `RankingSection` |

### Block (`data-block`)

| Tên cũ | `data-block` chuẩn | Component |
|---|---|---|
| `top-navigation` (khung dính + thanh menu) | `top-nav` (thanh menu); khung dính là element `header-frame` | `layout/TopNav` |
| `mobile-header`, `mobile-menu` | giữ nguyên | `layout/MobileNavigation` |
| `float-menu` | `side-menu` | `layout/SideMenu` |
| `video-modal` | giữ nguyên | `layout/VideoModal` (trước: `ui/VideoModal`) |
| `home-footer` (block của `HomeFooter`) | `site-footer` (cả `HomeFooter` và `PageFooter`) | `layout/SiteFooter` |
| (mới) nền video/ảnh hero | `hero-video` | trong `HeroSection` |
| `hero-download` | giữ nguyên | trong `HeroSection` |
| `news-slider` | `banner-slider` | trong `NewsSection` |
| `sidebar` | `section-sidebar` | trong `NewsSection`, `FeaturesSection`, `CharactersDesktop` |
| `news-tabs` | giữ nguyên | `news/NewsTabsBlock` |
| `character-slider`, `character-picker`, `character-video` | giữ nguyên | `CharactersDesktop`, `CharactersMobile` |
| (mới) cột chữ / ảnh lớn nhân vật | `character-info` · `character-art` | `CharactersDesktop` |
| `features-slider` · `features-dots` | giữ nguyên | `FeaturesSection` |
| `ranking-frame` | `ranking-board` | `RankingSection` |
| `ranking-tabs`, `ranking-table` | giữ nguyên | `RankingSection` |
| `breadcrumb`, `post-list`, `post-content`, `related-posts` | giữ nguyên | `NewsListSection`, `NewsDetailSection` |
| `pagination` (trước: element) | `pagination` (block) | `ui/Pagination` |

### Element (`data-element`)

| Tên cũ | `data-element` chuẩn |
|---|---|
| `ranking-title` | `section-title` |
| (mới) | `scale-layout` (khung `#scaleWrapper`), `header-frame` |
| (mới) trong `news-tabs` | `category-tabs`, `post-list` |
| `post-item`, `hover-tooltip` | giữ nguyên |

## 3. Component / hook / config

| Trước | Chuẩn |
|---|---|
| `layout/TopNavigation` (thanh menu + header mobile + menu trượt) | tách thành `layout/TopNav` + `layout/MobileNavigation` (ghép trong `app/layout.tsx`) |
| `layout/FloatMenu` | `layout/SideMenu` |
| `ui/VideoModal` | `layout/VideoModal` |
| `sections/home/news/HomeNewsSection` | `sections/home/news/NewsSection` |
| (mới) | `layout/NewsPageFrame` (khung `data-page` + banner của trang tin) |
| `useViewportMode()` (`"" \| "pc" \| "mb"`) | `useViewport()` → `{ width, isDesktop }` (`width === 0` = chưa xác định) |
| `useScrollIntoViewAfter` | `useScrollToOnReady` (giữ nguyên tham số) |
| (mới, tách từ `TopNavigation`) | `useGoHome` |
| `src/services/index.ts` (`getSiteConfig`, `getSiteSlide`, `getCategoriesNews`, `getPostNews`, `getDetailPost`, `getRank`) | `src/lib/vtvlive-sdk` + `getSdk()`: `sdk.site.getConfig`, `sdk.slides.getSlides`, `sdk.news.getHomeCategories`, `sdk.news.getPosts({ categoryId, limit })`, `sdk.news.getPost(slugOrId)`, `sdk.ranking.getRanking({ mode, scope })` |
| `src/services/types.ts` (snake_case) | `src/lib/vtvlive-sdk/types.ts`: kiểu `Raw*` (snake_case, dùng cho mock) và kiểu đã parse (camelCase) |
| `useSiteLink()` + khoá snake_case (`fb_page_link`) | `ui/SiteLink linkKey="fbPageLink"` (khoá camelCase của `SiteConfig`) |
| `useSiteImage("site_logo_url" \| "qrcode_img_link", …)` | `useSiteImage("siteLogoUrl" \| "qrcodeImgLink", …)` |
| `getDevice()` / `DeviceKind` | `getDeviceOs()` / `DeviceOs` |
| `GAME_ID` | `SDK_APP_ID` |
| `getHubBaseUrl()`, `getGameServiceBaseUrl()` | bỏ (SDK tự chọn host theo `SDK_ENV` / mock) |
| `RANK_PATH`, `NEWS_PATH_PREFIX`, `DETAIL_PATH_PREFIX` | `RANKING_PATH`, `NEWS_LIST_PATH`, `isNewsListPath()`, `isNewsDetailPath()` |
| `buildNewsDetailPath(slug)` | `buildNewsDetailPath(post)` (nhận `{ slug }`) |
| `DESIGN.mobileBreakpoint` | `DESIGN.screenMax`, `DESIGN.scaleBase` |
| route mock `posts/[slug]` | `posts/[slugOrId]` |
| kiểu `RankScope`, `RankEntry` | `RankingScope`, `RankingEntry` (SDK) |

### Biến môi trường

| Trước | Chuẩn |
|---|---|
| `NEXT_PUBLIC_HUB`, `NEXT_PUBLIC_API_SERVICE_GAME` | bỏ (host nằm trong SDK; chọn bằng `NEXT_PUBLIC_SDK_ENV=prod\|dev`) |
| `NEXT_PUBLIC_GAME_ID` | `GAMEHUBID` |
| (mới) | `NEXT_PUBLIC_SDK_ENV`, `NEXT_PUBLIC_SDK_CLIENT_ID` (`NEXT_PUBLIC_APP_CLIENT_ID` của bản gốc, giá trị công khai), `NEXT_PUBLIC_SDK_LANGUAGE`, `NEXT_PUBLIC_SDK_DEBUG` |

## 4. CSS

| Trước | Chuẩn |
|---|---|
| thang spacing mặc định (`p-4` = 16px) | `--spacing: 1px`, số trong class = px thiết kế (`p-16`); `w-[685px]` → `w-685` |
| breakpoint `md:` (769px) | variant `pc:` (`min-width: 769px`); `mb:` (≤ 768px) khai báo sẵn |
| breakpoint `xl:` (1920px) | variant `modal-wide:` (`min-width: 1920px`, chỉ popup video); `wide:` (≥ 1921px) khai báo sẵn, chưa dùng |
| `text-xs/base/lg/xl/2xl/3xl` | `fs-12 leading-16` / `fs-16 leading-24` / `fs-18 leading-28` / `fs-20 leading-28` / `fs-24 leading-32` / `fs-30 leading-36` (bỏ `leading-*` thừa nếu cùng chỗ đã có `leading-*` riêng) |
| `leading-7/8/9` | `leading-28/32/36` |
| `--color-brand` · `--color-brand-active` · `--color-line` | `--color-primary` · `--color-primary-active` · `--color-muted` |
| `#scale-wrapper`, `#transform-wrapper` | `#scaleWrapper`, `#transformWrapper` |
| `.padding-rank`, `.padding-detail-post(-mobile)` | `.padding-ranking`, `.padding-news-detail(-mobile)` |
| `.btn-mobile-menu` (CSS thô trong `scale-layout.css`) | `@utility btn-mobile-menu` trong `globals.css` |
| `@theme --breakpoint-md/xl` | bỏ (thay bằng `@custom-variant`) |


## 5. Asset

| Trước | Sau |
|---|---|
| `images/layout/float-menu/` | `images/layout/side-menu/` |
| `images/layout/float-menu/bg-float.png` | `images/layout/side-menu/bg-side-menu.png` |
| `images/home/characters/character-0N/playstyle-name.png` | `…/character-0N/info--mb.png` |
| `images/home/characters/character-0N/btn-playstyle.png` | `…/character-0N/btn-playstyle--mb.png` |
| `videos/character-0N.mp4` | `videos/characters-skill-0N--pc.mp4` |
| `mock/posts/post-thumb-01.jpg` | `mock/posts/post-cover-01.jpg` |
| `public/favicon/favicon.ico` | `public/favicon.ico` |
| `public/favicon/apple-touch-icon.png` | `public/favicon.png` |
| `public/favicon/{android-chrome-*,favicon-16x16,favicon-32x32,site.webmanifest}` | xoá (không được tham chiếu) |

Chi tiết từng file gốc: [ASSET-MAP.md](ASSET-MAP.md).

## 6. Link động (trường API config → khoá `SiteLink`)

| Trường JSON | `linkKey` | Dùng ở |
|---|---|---|
| `fb_page_link` | `fbPageLink` | top-nav, side-menu |
| `fb_group_link` | `fbGroupLink` | top-nav, mobile-menu, side-menu |
| `page_event_url` | `pageEventUrl` | top-nav |
| `page_support_url` | `pageSupportUrl` | top-nav, mobile-menu |
| `page_payment_url` | `pagePaymentUrl` | side-menu |
| `download_ios_link` | `downloadIosLink` | hero-download, side-menu |
| `download_android_link` | `downloadAndroidLink` | hero-download, side-menu |
| `download_apk_link` | `downloadApkLink` | side-menu |
| `link_online_mobile` | `linkOnlineMobile` | mobile-header (nút tải) |
| `site_logo_url` | `siteLogoUrl` (ảnh) | mobile-header, hero-download |
| `qrcode_img_link` | `qrcodeImgLink` (ảnh) | side-menu |

## 7. Id và class của khung (bản gốc → template)

| Bản gốc | Template |
|---|---|
| `#scaleWrapper`, `#transformWrapper` | giữ nguyên |
| `#container-page`, `.container-page` | giữ nguyên |
| `#banner` | `#section-hero` (trang tin: `#section-news-banner`) |
| `#footer-home` | `#home-footer` |
| `#footer` | `#site-footer` |
| `#nav-bar` | bỏ id; khung dính là `data-element="header-frame"` |
| `#scroll-top-rank` | `#section-ranking` |
| `#scroll-content` | `#section-news-detail` |
| `#position-scroll` | `#news-scroll-anchor` |
| `.btnMobileMenu` | `btn-mobile-menu` (utility) |
| `.wrapper-des` | `.character-description` |
| `.section` (đánh dấu trang cuộn) | thuộc tính `data-pager` |
| `.mtRank` | `.margin-home-mobile` |
| `.padding-tintuc`, `.padding-tintuc-ios` | `.padding-news`, `.padding-news-ios` |
| `.padding-detail-post-mobi` | `.padding-news-detail-mobile` |

## 8. Màu (bản gốc → template)

| Bản gốc (`tailwind.config.ts`) | Template | Giá trị |
|---|---|---|
| `red` | `primary` | `#ff5f59` |
| `redActive` | `primary-active` | `#ec2a28` |
| `yellow` | `gold` | `#fde089` |
| `bgBlack` | `surface-dark` | `#2c2c2c` |
| `bgPost` | `surface-post` | `#f4f4f4` |
| `border` | `muted` | `#939393` |
| `#e1e1e1` (viết trực tiếp) | `line-soft` | `#e1e1e1` |
| `#1d1d1d` (viết trực tiếp) | `ink` | `#1d1d1d` |
