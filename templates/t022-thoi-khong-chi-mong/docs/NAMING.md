# Bảng ánh xạ tên của site T022

Quy ước đặt tên chung: [../../STANDARD.md](../../STANDARD.md). File này chỉ ghi ánh xạ riêng của site
(bản gốc → section, block, link config, route) và bảng đổi tên khi chuẩn hoá.

## Route

| Bản gốc | Route chuẩn | File |
|---|---|---|
| `/` | `/` | `src/app/page.tsx` |
| `/Home/News` (cũ trong template: `/news`) | `/tin-tuc` | `src/app/tin-tuc/page.tsx` |
| `/Home/News#{slug}` (tab chuyên mục chọn bằng hash; cũ: `/news#{slug}`) | `/tin-tuc/danh-muc/{slug}` | `src/app/tin-tuc/danh-muc/[category]/page.tsx` |
| `/tin-tuc/{slug}` | `/tin-tuc/{slug}` | `src/app/tin-tuc/[slug]/page.tsx` |

Bảng xếp hạng nằm trong trang chủ (`#section-ranking`), không có route riêng.

## Section

| Bản gốc | `data-section` | `id` anchor | Component |
|---|---|---|---|
| `#section1` | `hero` | `section-hero` | `home/HeroSection` (`name="hero"`) |
| `#section1` (trang tin) | `news-banner` | `section-news-banner` | `news/NewsBannerSection` (bọc `HeroSection name="news-banner"`) |
| `#section2` | `announcement` | `section-announcement` | `home/announcement/AnnouncementSection` |
| `#section3` | `characters` | `section-characters` | `home/CharactersSection` |
| `#section4` | `features` | `section-features` | `home/FeaturesSection` |
| `#bang-xep-hang` (`.section5`) | `ranking` | `section-ranking` | `home/ranking/RankingSection` |
| `.news-section` (trang danh sách) | `news-list` (cũ `news`) | `section-news-list` | `news/NewsContentShell` + `NewsListSection` |
| `.news-section` (trang chi tiết) | `news-detail` (cũ `news`) | `section-news-detail` | `news/NewsContentShell` + `NewsDetailSection` |

## Block

| Bản gốc | `data-block` (cũ → mới) | Component |
|---|---|---|
| `.text-section1` | `hero-title` (cũ `hero-slogan`) | trong `HeroSection` |
| `.swiper-topup` | `banner-slider` (cũ `top-slider`) | `announcement/BannerSliderBlock` (cũ `TopSliderBlock`) |
| `.center-menu` | `download` (cũ `center-menu`) | `announcement/DownloadBlock` (cũ `CenterMenuBlock`) |
| `.section2 .news-block` | `news-tabs` | `announcement/NewsTabsBlock` |
| `.list-btn-event` | `quick-links` | `announcement/QuickLinksBlock` |
| `.character-info` + `.character-skill` | `character-info` (cũ `character-info` + `character-skill`) | trong `CharactersSection` (2 lớp cùng tên block) |
| `.character-artifact` | `character-art` | trong `CharactersSection` |
| `.character-video` + `.btn-play-charactor` | `character-video` (cũ `character-video` + `btn-play-character`) | trong `CharactersSection` (desktop: khung video, mobile: nút play) |
| `.characters-selector` | `character-picker` | trong `CharactersSection` |
| `.swiper-feature` | `features-slider` | trong `FeaturesSection` |
| `.table-rank-tab` | `ranking-tabs` | trong `RankingSection` |
| `.table-rank-content` | `ranking-table` | `ranking/RankingTableBlock` (cũ `RankingTable`) |
| `.news-section .news-tab` | `category-tabs` | trong `NewsListSection` |
| `.news-section .news-list` | `post-list` | trong `NewsListSection` |
| `.breadcrumb` | `breadcrumb` | trong `NewsDetailSection` |
| `.article` | `post-content` (cũ `article`) | trong `NewsDetailSection` |
| `.other-news` | `related-posts` | trong `NewsDetailSection` |
| `.menu-top-mobile` | `mobile-header` | `layout/MobileNavigation` |
| `.menu-left-mobile` | `mobile-menu` | `layout/MobileNavigation` |
| `.right-menu` | `side-menu` (cũ `right-menu`) | `layout/SideMenu` (cũ `RightMenu`) |
| `.btn-rank` + `.btn-goTop` | `section-nav` (khối bao hai nút nổi) | `layout/SectionNav` (cũ `FloatingButtons`) |
| `.popup-video.popup-event` | `video-modal` (cũ `video-popup`) | `providers/VideoModalProvider` (cũ `VideoPopupProvider`) |
| `[data-vplay-widget=footer]` | `site-footer` | `layout/SiteFooter` |

## Element

| Bản gốc | `data-element` (cũ → mới) | Nơi dùng |
|---|---|---|
| `main` + `.bg-section` | `page-background`, `page-background-mobile` | `ui/PageBackdrop` |
| `.main-container` | `page-sections` | `ui/PageBackdrop` |
| `.page-title` | `section-title` | `ui/SectionTitle` |
| `h2.news-title` | `news-heading` | `news/NewsContentShell` |
| `.popup-overlay` | `video-modal-overlay` (cũ block `popup-overlay`) | `providers/VideoModalProvider` |
| `.popup-download` | `download-notice` (cũ block `download-notice`) | `layout/MobileNavigation` |
| `.btn-rank` | `btn-ranking` | `layout/SectionNav` |
| `.btn-goTop` | `btn-go-top` | `layout/SectionNav` |
| `.news-block .news-tab` | `category-tabs` | `announcement/NewsTabsBlock` |
| `.news-block .news-list` | `post-list` | `announcement/NewsTabsBlock` |
| `#particles-js` | `particles` | `ui/ParticlesBackground` |

## Link động (giá trị server render → khoá config)

Bản gốc in thẳng `Model.HubSettings.*` / `Model.SiteSettings.VplayHubConfigs.*` vào HTML;
template dùng `<SiteLink linkKey="...">` hoặc `useSiteConfig()`.

| Giá trị bản gốc | Khoá trong template | Dùng ở |
|---|---|---|
| `fb_page_link` | `fbPageLink` | menu mobile, side-menu, nút Fanpage |
| `fb_group_link` | `fbGroupLink` | menu mobile, side-menu |
| `page_support_url` | `pageSupportUrl` | menu mobile, nút CSKH |
| `download_ios_link` | `downloadIosLink` | side-menu, block `download`, nút tải mobile |
| `download_android_link` | `downloadAndroidLink` | side-menu, block `download`, nút tải mobile |
| `download_apk_link` | `downloadApkLink` | side-menu, block `download` |
| `download_pc_link` | `downloadPcLink` | side-menu, nút tải mobile (Windows) |
| `qrcode_img_link` | `qrcodeImgLink` (ảnh) | side-menu |
| `ID_VIDEO_YOUTUBE` | `introYoutubeId` | nút play ở hero trang chủ |
| `CHARACTER_VIDEO` | `characterYoutubeIds` | video từng môn phái |

Link gắn cứng trong HTML gốc (nạp thẻ, giftcode, Zalo, OneLink, video banner trang tin) nằm ở `STATIC_LINKS`
trong `src/config/site.config.ts` (`INTRO_VIDEO.newsPageYoutubeId` cũ đã gộp vào `STATIC_LINKS.newsPageIntroYoutubeId`).

## Đổi tên khi chuẩn hoá (tên cũ → tên chuẩn)

| Loại | Cũ | Mới |
|---|---|---|
| Component layout | `PageFrame` | `NewsPageFrame` (trang tin); trang chủ ghép trực tiếp trong `app/page.tsx` |
| Component layout | `RightMenu` · `FloatingButtons` | `SideMenu` · `SectionNav` |
| Component | `sections/shared/HeroSection` (`variant="home"\|"news"`) | `sections/home/HeroSection` (`name="hero"\|"news-banner"`) + `sections/news/NewsBannerSection` |
| Component | `NewsSectionShell` | `NewsContentShell` (thêm prop `name`) |
| Provider / hook | `VideoPopupProvider` · `useVideoPopup` | `VideoModalProvider` · `useVideoModal` |
| Hook | `useFullyInViewport` | `useInView` |
| Content | `RIGHT_MENU_LINKS` · `NEWS_SECTION_ID` | `SIDE_MENU_LINKS` · `buildNewsSectionId(name)` |
| Content | `character.images.properties` | `character.images.info` |
| Config | `INTRO_VIDEO.newsPageYoutubeId` | `STATIC_LINKS.newsPageIntroYoutubeId` |
| URL | `NEWS_LIST_PATH = "/news"` · `buildNewsCategoryPath(slug)` → `/news#slug` · `buildNewsDetailPath(slug)` | `"/tin-tuc"` · `/tin-tuc/danh-muc/{slug}` · `buildNewsDetailPath({ id, slug })`; thêm `buildSectionAnchor` |
| SDK | `getPostById` · `getPost(slug)` · `getRanking(mode, scope, limit)` | `getPost(slugOrId)` · `getRanking({ mode, scope, limit })`; thêm `getRelatedPosts(postId, limit)` · `getPosts({ hotFirst })` |
| Mock | — | thêm route `posts-related` |
| CSS token | `--font-fzh` · `--color-news-scroll-track/thumb` | `--font-fzh-game-full` · `--color-scroll-track/thumb` |
| CSS hiệu ứng | `--animate-float-y` (keyframes `translate-y`) · keyframes `scale-play-btn` | `--animate-title-bob` (keyframes `title-bob`) · keyframes `scale-play` |
| Types | `src/types/particles.d.ts` | `src/components/ui/particles.d.ts` |
| Asset | `layout/right-menu/` · `bg-right-menu.png` · `layout/floating/` | `layout/side-menu/` · `bg-side-menu.png` · `layout/section-nav/` |
| Asset | `announcement/bg-center-menu.png` · `character-0N/properties.png` · `mock/img-qrcode.png` | `announcement/bg-download.png` · `character-0N/info.png` · `mock/config/img-qrcode.png` |
