# Bảng ánh xạ tên của site T030

Quy ước đặt tên chung: [../../STANDARD.md](../../STANDARD.md). File này chỉ ghi ánh xạ riêng của site
(bản gốc → section, block, link config, route) và bảng đổi tên khi chuẩn hoá.

## Route

| Bản gốc | Route chuẩn | File |
|---|---|---|
| `/` | `/` | `src/app/page.tsx` |
| `/News` | `/tin-tuc` | `src/app/tin-tuc/page.tsx` |
| `/News/{slug}` | `/tin-tuc/danh-muc/{slug}` | `src/app/tin-tuc/danh-muc/[category]/page.tsx` |
| `/NewsDetail/{slug}/{id}` | `/tin-tuc/{slug}` | `src/app/tin-tuc/[slug]/page.tsx` |

Bảng xếp hạng nằm trong trang chủ (`#section-ranking`), không có route riêng.

## Section

| Bản gốc | `data-section` | `id` anchor | Component |
|---|---|---|---|
| `#page1` | `hero` | `section-hero` | `HeroSection` |
| `#page2` | `announcement` | `section-announcement` | `AnnouncementSection` |
| `#page3` | `characters` | `section-characters` | `CharactersSection` |
| `#page4` | `features` | `section-features` | `FeaturesSection` |
| `#page5` | `ranking` | `section-ranking` | `RankingSection` |
| `.page1-news` | `news-banner` | — | `NewsBannerSection` |
| `.page2-news` (trang danh sách) | `news-list` | `section-news-list` | `NewsContentShell` + `NewsListSection` |
| `.page2-news` (trang chi tiết) | `news-detail` | `section-news-detail` | `NewsContentShell` + `NewsDetailSection` |

## Block

| Bản gốc | `data-block` | Component |
|---|---|---|
| `.page1 video` | `hero-video` | trong `HeroSection` |
| `.page1` (logo, nhãn, Vplay) | `hero-top` | trong `HeroSection` |
| `.page1` (ảnh slogan) | `hero-title` | trong `HeroSection` |
| `.page2 .block1` | `download` | `announcement/DownloadBlock` |
| `#slider-p2` | `banner-slider` | `announcement/BannerSliderBlock` |
| `.news-block` | `news-tabs` | `announcement/NewsTabsBlock` |
| `.page2 .block3` | `quick-links` | `announcement/QuickLinksBlock` |
| `.page3-left` | `character-info` | trong `CharactersSection` |
| `.page3-art` | `character-art` | trong `CharactersSection` |
| `.page3-btns` | `character-picker` | trong `CharactersSection` |
| `#slider-p4` | `features-slider` | trong `FeaturesSection` |
| `.bxh-top` | `ranking-tabs` | trong `RankingSection` |
| `.bxh-pane` | `ranking-table` | `ranking/RankingTableBlock` |
| `.p5-bottom-nav` | `footer-nav` | `layout/FooterNav` |
| `.page1-news` (nội dung) | `news-banner-top` | trong `NewsBannerSection` |
| `.news-tabs-nav` | `category-tabs` | trong `NewsListSection` |
| `.news-list-scroll` | `post-list` | trong `NewsListSection` |
| — | `pagination` (rỗng, giữ khoảng cách) | trong `NewsListSection` |
| `.breadcum` | `breadcrumb` | trong `NewsDetailSection` |
| `.news-detail-content` | `post-content` | trong `NewsDetailSection` |
| `.news-detail-others` | `related-posts` | trong `NewsDetailSection` |
| `.header-mobile` | `mobile-header` | `layout/MobileNavigation` |
| `.menu-mobile` | `mobile-menu` | `layout/MobileNavigation` |
| `.side-menu` | `side-menu` | `layout/SideMenu` |
| `.nav-page` | `section-nav` | `layout/SectionNav` |
| `[data-vplay-widget=footer]` | `site-footer` | `layout/SiteFooter` |

## Link động (class jQuery → khoá config)

Bản gốc gán `href` bằng jQuery theo class; template dùng `<SiteLink linkKey="...">`.

| Class gốc | `linkKey` | Nguồn (API config) |
|---|---|---|
| `.btnFanpage` | `fbPageLink` | `fb_page_link` |
| `.btnGroup` | `fbGroupLink` | `fb_group_link` |
| `.btnNapThe` | `pagePaymentUrl` | `page_payment_url` |
| `.btnGifcode` | `pageGiftcodeUrl` | `page_giftcode_url` |
| `.btnEvent` | `pageEventUrl` | `page_event_url` |
| `.btnCskh` | `pageSupportUrl` | `page_support_url` |
| `.btnPlaynow` | `linkPlayGame` | `link_play_game` |
| `.btnDownloadIos` | `downloadIosLink` | `download_ios_link` |
| `.btnDownloadAndroid` | `downloadAndroidLink` | `download_android_link` |
| `.btnDownloadApk` | `downloadApkLink` | `download_apk_link` |
| `.qrcode img` | `qrcodeImgLink` (ảnh) | `qrcode_img_link` |

## Đổi tên khi chuẩn hoá theo STANDARD.md

| Loại | Tên cũ | Tên chuẩn |
|---|---|---|
| Route | `/news`, `/news/{slug}` | `/tin-tuc`, `/tin-tuc/danh-muc/{slug}` |
| Route | `/newsdetail/{slug}/{id}` | `/tin-tuc/{slug}` |
| `data-page` | `news` | `news-list` / `news-detail` |
| `data-section` | `news-content` | `news-list` / `news-detail` |
| id anchor | `section-news-content` | `section-news-list` / `section-news-detail` |
| `data-block` | `carousel-top` (`data-element`) | `banner-slider` |
| `data-block` | `carousel-features` (`data-element`) | `features-slider` |
| Component | `announcement/TopSliderBlock` | `announcement/BannerSliderBlock` |
| Component | `sections/home/ranking/FooterNav` | `layout/FooterNav` |
| `urls.ts` | (chuỗi `"/"` viết tay) | `HOME_PATH` |
| SDK | `news.getPostById`, `news.getPostDetail` | bỏ; dùng `news.getPost(slug)` + `news.getRelatedPosts(postId, limit)` |
| SDK | `ranking.getRanking(mode, scope, limit)` | `ranking.getRanking({ mode, scope, limit })` |
| Asset | `effects/leaf-N.png` | `effects/effect-leaf-N.png` |
| Asset | `mock/slides/slide-top-01`, `slide-bottom-0N` | `mock/slides/slide-01`, `slide-02…07` |
| Asset | `common/share-fb.jpg` (tham chiếu) | `common/img-share.jpg` (ảnh tự ghép, xem ASSET-MAP) |
| CSS | `fs-*` dùng `calc(var(--spacing) * …)` | `--spacing(--value(number))` |
