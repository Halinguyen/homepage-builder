# Bảng ánh xạ tên của site T031

Quy ước đặt tên chung: [../../STANDARD.md](../../STANDARD.md). File này chỉ ghi ánh xạ riêng của site
(bản gốc → section, block, link config, route) và bảng đổi tên khi chuẩn hoá.

## Route

| Bản gốc | Route chuẩn | File |
|---|---|---|
| `/` | `/` | `src/app/page.tsx` |
| `/danh-muc` | `/tin-tuc` | `src/app/tin-tuc/page.tsx` |
| `/danh-muc/{slug}` | `/tin-tuc/danh-muc/{slug}` | `src/app/tin-tuc/danh-muc/[category]/page.tsx` |
| `/tin-tuc/{slug}` | `/tin-tuc/{slug}` | `src/app/tin-tuc/[slug]/page.tsx` |

Bảng xếp hạng nằm trong trang chủ (`#section-ranking`), không có route riêng.
Link vào trang tin kèm `#section-news-list` / `#section-news-detail` (tên cũ `#page-inner`; id `page-inner`
vẫn còn trên lớp nội dung vì link soạn trên CMS dùng anchor này).

## Section

| Bản gốc | `data-section` | `id` anchor | Component |
|---|---|---|---|
| `#page1` | `hero` | `section-hero` | `sections/home/HeroSection` |
| `#page1` (trang tin) | `news-banner` | `section-news-banner` | `sections/news/NewsBannerSection` (bọc `HeroSection name="news-banner"`) |
| `#page2` | `announcement` | `section-announcement` | `AnnouncementSection` |
| `#page3` | `characters` (cũ `factions`) | `section-characters` | `CharactersSection` (cũ `FactionsSection`) |
| `#page4` | `features` | `section-features` | `FeaturesSection` |
| `#page5` | `ranking` | `section-ranking` | `RankingSection` |
| `.page2-news` (danh sách) | `news-list` (cũ `news-content`) | `section-news-list` | `NewsContentShell` + `NewsListSection` |
| `.page2-news` (chi tiết) | `news-detail` (cũ `news-content`) | `section-news-detail` | `NewsContentShell` + `NewsDetailSection` |

## Block và element

| Bản gốc | Tên chuẩn | Component |
|---|---|---|
| `.top-layer` | `hero-top` | `HeroSection` |
| ảnh slogan | `hero-title` (block mới) | `HeroSection` |
| `.buttons-socials` | `hero-socials` (element) | `HeroSection` |
| nút xem trailer | `play-video-button` (element) | `HeroSection` |
| `#videoModal` | `video-modal` | `layout/VideoModal` |
| `.page2 .block1` | `download` | `announcement/DownloadBlock` |
| `#slider-p2` | `banner-slider` (cũ `carousel-banner`, element) | `announcement/BannerSliderBlock` + `ui/Carousel` |
| `.news-block` | `news-tabs` | `announcement/NewsTabsBlock` |
| tab / danh sách trong `news-tabs` | `category-tabs`, `post-list` (cũ `news-tabs`, `news-list`; element) | `NewsTabsBlock` |
| `.page2 .block3` | `quick-links` | `announcement/QuickLinksBlock` |
| `.page3-art` | `character-art` (cũ `faction-art`) | `CharactersSection` |
| `.page3-name`, `.page3-skill`, `.page3-chiso` | `character-info` (block) chứa element `character-name`, `character-skill`, `character-stats` (cũ 3 block `faction-*`) | `CharactersSection` |
| `.page3-btns` | `character-picker` (cũ `faction-picker`) | `CharactersSection` |
| `.slider-p4` | `features-slider` | `FeaturesSection` |
| `.bxh-top` | `ranking-tabs` | `RankingSection` |
| khung bảng | `ranking-board` (mới) | `RankingSection` |
| `.bxh-pane` | `ranking-table` | `ranking/RankingTableBlock` (cũ `RankingTable`) |
| `.p5-bottom-nav` | `footer-nav` | `layout/FooterNav` |
| `.news-tabs-nav` | `category-tabs` | `NewsListSection` |
| `.news-list-scroll` | `post-list` | `NewsListSection` |
| `.news-pagination-wrap` | `pagination` | `NewsListSection` |
| `.breadcum` | `breadcrumb` | `NewsDetailSection` |
| `.news-detail-content` | `post-content` (nay bọc cả tiêu đề; phần HTML là element `post-body`) | `NewsDetailSection` |
| `.news-detail-others` | `related-posts` | `NewsDetailSection` |

### Layout

| Bản gốc | `data-block` | Component |
|---|---|---|
| `.header-mobile` | `mobile-header` | `layout/MobileNavigation` |
| `.menu-mobile` | `mobile-menu` | `layout/MobileNavigation` |
| `.side-menu` | `side-menu` | `layout/SideMenu` |
| `.nav-page` | `section-nav` | `layout/SectionNav` |
| `[data-vplay-widget=footer]` | `site-footer` | `layout/SiteFooter` |
| (khung trang tin) | — | `layout/NewsPageFrame` (cũ `PageFrame`; trang chủ dựng thẳng trong `app/page.tsx`) |

## Đổi tên khác

| Loại | Tên cũ | Tên chuẩn |
|---|---|---|
| Content | `content/factions.ts` (`FACTIONS`, `Faction`) | `content/characters.ts` (`CHARACTERS`, `Character`) |
| URL | `buildNewsListHref`, `buildNewsCategoryHref`, `buildNewsDetailHref`, `NEWS_CONTENT_ANCHOR_ID` | `NEWS_LIST_PATH`, `buildNewsCategoryPath`, `buildNewsDetailPath`, `buildPagePath`, `buildSectionAnchor`, `HOME_PATH` |
| SDK | `languageName`; `getRanking(mode, scope)`; `getPost(slug)` | `language` (+ `clientId`, `redirectUri`); `getRanking({ mode, scope })`; `getPost(slugOrId)` |
| Config / env | (thiếu) | `SDK_CLIENT_ID` / `NEXT_PUBLIC_SDK_CLIENT_ID` |
| CSS màu | `--color-accent` (`text-accent`, `bg-accent`) | `--color-primary` (`text-primary`, `bg-primary`) |
| CSS utility | `shine-sweep`, `--animate-flash`, `@keyframes flash` | `shine-overlay` + `animate-shine`, `--animate-shine`, `@keyframes shine` |
| CSS | `fs-*`: `calc(var(--spacing) * …)` | `--spacing(--value(number))` |
| Asset | `home/factions/faction-0N/stats.webp` | `home/characters/character-0N/info.webp` |
| Asset | `home/factions/{bg,title}-factions*` | `home/characters/{bg,title}-characters*` |
| Asset | `layout/hero/*` | `home/hero/*` |
| Asset | `common/share-fb.webp` | `common/img-share.webp` |
| Asset | `favicon/favicon-32x32.png`, `favicon/apple-touch-icon.png`, `favicon/favicon-16x16.png` | `favicon.png` (hai file sau bỏ) |
| Asset mock | `mock/img-qrcode-square.svg` | `mock/config/img-qrcode.svg` |

## Link động (trường config của bản gốc → khoá `linkKey`)

Bản gốc đọc `SiteConfigDto` trong view Razor; template dùng `<SiteLink linkKey="...">`.

| `SiteConfigDto` | `linkKey` | Nguồn (API config) |
|---|---|---|
| `FbPageLink` | `fbPageLink` | `fb_page_link` |
| `LinkJoinGroup` | `fbGroupLink` | `fb_group_link` |
| `TiktokLink` | `tiktokLink` | `tiktok_link` |
| `PagePaymentUrl` | `pagePaymentUrl` | `page_payment_url` |
| `PageGiftcodeUrl` | `pageGiftcodeUrl` | `page_giftcode_url` |
| `PageEventUrl` | `pageEventUrl` | `page_event_url` |
| `PageSupportUrl` | `pageSupportUrl` | `page_support_url` |
| `LinkH5` | `linkH5` | `link_h5` |
| `WebDomain` | `webDomain` | `web_domain` |
| `DownloadIosLink` | `downloadIosLink` | `download_ios_link` |
| `DownloadAndroidLink` | `downloadAndroidLink` | `download_android_link` |
| `DownloadApkLink` | `downloadApkLink` | `download_apk_link` |
| `LinkHeaderHomepage` | `linkHeaderHomepage` | `link_header_homepage` |
| `LinkBanner` … `LinkBanner5` | `bannerLinks[0..4]` (mảng) | `link_banner`, `link_banner 2` … `link_banner 5` |
| `QrcodeImgLink` | `qrcodeImgLink` (ảnh) | `qrcode_img_link` |
| `IntroYoutubeEmbedLink` | `introYoutubeEmbedLink` (video) | `intro_youtube_embed_link` |
