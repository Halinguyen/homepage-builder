# Bảng ánh xạ tên của site T023

Quy ước đặt tên chung: [../../STANDARD.md](../../STANDARD.md). File này chỉ ghi ánh xạ riêng của site
(bản gốc → section, block, link config, route) và bảng đổi tên khi chuẩn hoá.

## Route

| Bản gốc | Route chuẩn | File |
|---|---|---|
| `/` | `/` | `src/app/page.tsx` |
| `/tintuc` | `/tin-tuc` | `src/app/tin-tuc/page.tsx` |
| (tab chuyên mục, chỉ là state) | `/tin-tuc/danh-muc/{slug}` | `src/app/tin-tuc/danh-muc/[category]/page.tsx` |
| `/tintuc/{slug}` | `/tin-tuc/{slug}` | `src/app/tin-tuc/[slug]/page.tsx` |

Bảng xếp hạng nằm trong trang chủ (`#section-ranking`), không có route riêng.

## Section

| Bản gốc (id · file) | `data-section` | `id` anchor | Component |
|---|---|---|---|
| `banner` · `Banner-page.tsx` | `hero` | `section-hero` | `HeroSection` |
| `new` · `New-page.tsx` | `news` | `section-news` | `NewsSection` |
| `art` · `Art-page.tsx` (cũ: `generals`) | `characters` | `section-characters` | `CharactersSection` |
| `rank` · `Rank-page.tsx` | `ranking` | `section-ranking` | `RankingSection` |
| `slide` · `Slides-page.tsx` | `gallery` | `section-gallery` | `GallerySection` |
| `banner` (dùng lại ở trang tin; cũ: `hero`) | `news-banner` | `section-news-banner` | `NewsBannerSection` (bọc `HeroSection`) |
| `new` · `tintuc/Contents.tsx` | `news-list` | `section-news-list` | `NewsListSection` |
| `new` · `tintuc/NewsDetail.tsx` | `news-detail` | `section-news-detail` | `NewsDetailSection` |

## Block

| Section | `data-block` | Tên cũ | Nội dung |
|---|---|---|---|
| hero | `hero-title` | — | ảnh slogan + nút Play trailer |
| hero | `hero-actions` | — | (mobile) nút Tải + nút Play |
| hero | `hero-download` | — | (desktop) khung tải game: QR, cửa hàng, Chơi ngay, Nạp, APK |
| news | `banner-slider` | `news-slider` | slider banner từ API |
| news | `news-tabs` | `news-tabs` (chỉ là hàng tab) | wrapper của element `category-tabs` (tab chuyên mục + nút xem tất cả) và `post-list` (5 tin) |
| characters | `character-slider` | `generals-slider` | slider ảnh tướng của phe đang chọn |
| characters | `character-picker` | `faction-picker` | nút chọn phe |
| ranking | `ranking-board` | — | khung bảng (bố cục desktop hoặc mobile) |
| ranking | `ranking-tabs` | — | 2 nút tab |
| ranking | `ranking-table` | — | bảng 4 cột (`ranking/RankingTableBlock`) |
| gallery | `gallery-slider` | — | slider coverflow + nút + chấm |
| news-list | `category-tabs` | — | tab chuyên mục |
| news-list | `post-list` | — | 4 tin mỗi trang |
| news-list | `pagination` | — | `ui/Pagination` |
| news-detail | `post-content` | — | tiêu đề, ngày, nội dung CMS |
| news-detail | `related-posts` | `other-posts` | "TIN KHÁC" |

Element dùng: `section-title` (ảnh tiêu đề của section), `category-tabs` · `post-list` (trong `news-tabs`), `scale-layout`.

## Layout

| Bản gốc | `data-block` / `data-element` | Component |
|---|---|---|
| `ScaleLayout.tsx` (`#scaleWrapper`, `#transformWrapper`) | element `scale-layout` | `layout/ScaleLayout` |
| `layout/Header.tsx` (thanh ngang, ≥ 1024px) | `top-nav` (cũ: `header-desktop`) | `layout/TopNav` |
| `layout/Header.tsx` (thanh mobile, < 1024px) | `mobile-header` (cũ: `header-mobile`) | `layout/MobileNavigation` |
| `layout/Header.tsx` (menu thả xuống) | `mobile-menu` | `layout/MobileNavigation` |
| `layout/Float.tsx` | `side-menu` (cũ: `float-menu`) | `layout/SideMenu` (cũ: `FloatMenu`) |
| `layout/Footer.tsx` | `site-footer` | `layout/SiteFooter` |
| `VideoTrailer.tsx` | `video-modal` (cũ: `video-trailer`) | `layout/VideoModal` (cũ: `VideoTrailer`) |
| `page/Tintuc.tsx` + `page/Detail.tsx` (phần chung) | `data-page="news-list"` / `"news-detail"` | `layout/NewsPageFrame` (cũ: `pages/NewsPageClient`) |

`#scaleWrapper` và `#transformWrapper` giữ nguyên id của bản gốc vì CSS co giãn bám vào chúng.

## Dữ liệu (Redux → provider / hook)

| Bản gốc | Template |
|---|---|
| `store.storeApp.siteConfig` | `useSiteConfig()` (`providers/SiteConfigProvider`) |
| `store.storeApp.categories / slideNews / activeTab` | `useNews()` (`providers/NewsProvider`) |
| `createAsyncThunk` trong `services/index.ts` | `getSdk().…` (`lib/vtvlive-sdk/modules.ts`) + `useAsyncData` |
| `siteConfig.page_payment_url` (snake_case) | `config.pagePaymentUrl` (camelCase, qua parser của SDK) |
| `handleClickLink(e, link)` | `<SiteLink linkKey="…">` |

## Bảng đổi tên khi chuẩn hoá (cũ → chuẩn)

| Loại | Tên cũ | Tên chuẩn |
|---|---|---|
| Hook | `useViewportWidth()` → `number` | `useViewport()` → `{ width, isDesktop }` |
| Component UI | `sections/news/NewsPagination` | `ui/Pagination` |
| Component block | `ranking/RankingTable` | `ranking/RankingTableBlock` |
| Content | `content/generals.ts` (`FACTIONS`, `Faction`, `GeneralArt`) | `content/characters.ts` (`CHARACTER_GROUPS`, `CharacterGroup`, `CharacterArt`) |
| Content | `MenuItem`, `HOME_MENU`, `buildNewsPageMenu`, `RETURN_TO*` trong `content/sections.ts` | `content/navigation.ts` (+ `HeaderMenuItem`) |
| Config | `DESIGN_FRAME` (`mobile`, `desktop`, `wide`, `mobileMaxWidth`, `desktopMaxWidth`) | `DESIGN` (`mobileWidth`, `desktopWidth`, `wideWidth`, `scaleBase`, `screenMax`) |
| Config | `NEWS_LIST_PAGE_SIZE`, `API_LIMITS.newsListAll`, `API_LIMITS.newsDetailOthers` | `API_LIMITS.newsListPageSize`, `.newsListFetch`, `.newsDetailRelatedFetch` |
| Hàm URL | `buildNewsDetailPath(slug)`, `NEWS_LIST_PATH = "/tintuc"` | `buildNewsDetailPath(post)`, `NEWS_LIST_PATH = "/tin-tuc"`, thêm `buildNewsCategoryPath`, `buildPagePath`, `buildSectionAnchor`, `HOME_PATH` |
| SDK | `getPost(slug)`, `getRanking(mode, scope, limit)` | `getPost(slugOrId)`, `getRanking({ mode, scope, limit })` |
| Mock | route `posts/[idOrSlug]` | `posts/[slugOrId]` |
| CSS (font) | `--font-UTM`, `--font-FzEVIL`, `--font-FzGameBr` | `--font-sans`, `--font-fz-evil-empire`, `--font-fz-game-br` |
| CSS (màu) | — | `--color-red`, `--color-scroll-track`, `--color-scroll-thumb` |
| CSS (hoạt ảnh) | `animate-TranslateY`, `animate-logoPulse`, `animate-logoTextSkew`, `animate-decorFloatReverse1s` | `animate-title-bob`, `animate-pulse-glow`, `animate-wobble-glow`, `animate-float-scale` |
| CSS (utility) | `.btnMobileMenu`, `.menu-mobile`, `.bg-blur` | `btn-mobile-menu`, `mobile-menu-frame`, `bg-[rgba(9,9,9,0.8)]` |
| CSS (utility) | `.myBullet` · `.myActiveBullet` · `.newsBullet` · `.activeNewsBullet` | `gallery-dot` · `gallery-dot-active` · `banner-dot` · `banner-dot-active` |
| CSS (utility) | `.custom-scrollbar` · `.new-detail-scrollbar` | `scrollbar-ranking` · `scrollbar-content` |
| CSS (file) | khối `#scaleWrapper` / `#transformWrapper` trong `globals.css`; `.mySwiper` | `styles/scale-layout.css`; `styles/gallery-slider.css` (`.gallery-swiper`) |
| CSS (variant) | `md:` (769px), `lg:` (1024px), `xl:` (1920px) | `pc:`, `nav-full:`, `modal-wide:` (thêm `mb:` ≤ 768px, `wide:` ≥ 1921px) |
| CSS (đơn vị) | thang Tailwind mặc định (`p-4` = 16px), `w-[120px]`, `text-[22px]` | `--spacing: 1px`: `p-16`, `w-120`, `fs-22` |

## Asset

Thư mục và ánh xạ từng file: [ASSET-MAP.md](ASSET-MAP.md).

| Thư mục cũ | Thư mục chuẩn |
|---|---|
| `images/layout/header/` | `images/layout/mobile-header/` · `images/layout/mobile-menu/` · `images/layout/top-nav/` · logo và tên game → `images/common/` |
| `images/layout/float-menu/` | `images/layout/side-menu/` (`bg-float-menu.png` → `bg-side-menu.png`) |
| `images/home/generals/` | `images/home/characters/` — mỗi phe một thư mục: `{phe}/faction.png` + `{phe}/character-0N/{art,art--mb}.png` |
| `images/home/news/bg-news*`, `title-news*` (dùng chung với trang tin) | `images/common/` |
| `images/home/news/art-news.png` | `images/home/news/img-news-character.png` |
| `mock/img-qrcode.png` · `mock/slides/slide-news-01.jpg` | `mock/config/img-qrcode.png` · `mock/slides/slide-01.jpg` |
