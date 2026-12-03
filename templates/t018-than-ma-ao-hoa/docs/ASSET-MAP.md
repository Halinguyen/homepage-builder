# Bảng ánh xạ asset: nguồn gốc -> template

Bản gốc không lưu asset trong project mà tải từ CDN khi chạy. Template chép các file
đang dùng về `public/assets` và đổi tên theo quy ước (xem [NAMING.md](NAMING.md)).

- `{CDN}`  = `https://website-assets-cdn.vtvlive.vn/web-game/t018/images` (bản gốc: `NEXT_PUBLIC_APP_SERVICE_PATH`)
- `{SITE}` = `https://thanmaaohoa.vplay.vn` (thư mục `public/` của bản gốc)
- Dòng `static-cmshub.vtvlive.vn` = ảnh do CMS quản lý, chỉ dùng cho dữ liệu mock.

Chỉ các file mà trang chủ, tin tức, chi tiết tin và bảng xếp hạng dùng mới được chép.

| Nguồn | File trong template |
|---|---|
| `{CDN}/banner/1920/logo.png` | `public/assets/images/common/logo-game.png` |
| `{CDN}/banner/1920/logo-duatop.png` | `public/assets/images/common/logo-game-small.png` |
| `{CDN}/banner/768/logo-duatop.png` | `public/assets/images/common/logo-game-small--mb.png` |
| `https://website-assets-cdn.vtvlive.vn/logoVlive/LandingFooter/logo-vplay-primary.png` | `public/assets/images/common/logo-vplay-primary.png` |
| `{CDN}/float/1920/logo-app-landing.png` | `public/assets/images/common/icon-app.png` |
| `{CDN}/float/1920/QR.png` | `public/assets/images/common/img-qrcode.png` |
| `{CDN}/banner/1920/18-tuoi.png` | `public/assets/images/common/badge-age-18.png` |
| `{CDN}/home/1920/bg-left.png` | `public/assets/images/common/bg-sidebar.png` |
| `{CDN}/header/768/bg-head.png` | `public/assets/images/layout/mobile-header/bg-header.png` |
| `{CDN}/header/768/Iconapp-T018.png` | `public/assets/images/layout/mobile-header/icon-app.png` |
| `{CDN}/header/768/tai-game.png` | `public/assets/images/layout/mobile-header/btn-download.png` |
| `{CDN}/float/1920/float-bg-landing.png` | `public/assets/images/layout/side-menu/bg-side-menu.png` |
| `{CDN}/float/1920/btn-Store.png` | `public/assets/images/layout/side-menu/btn-appstore.png` |
| `{CDN}/float/1920/btn-Play.png` | `public/assets/images/layout/side-menu/btn-googleplay.png` |
| `{CDN}/float/1920/btn-apk.png` | `public/assets/images/layout/side-menu/btn-apk.png` |
| `{CDN}/float/1920/Group.png` | `public/assets/images/layout/side-menu/btn-group.png` |
| `{CDN}/float/1920/Fanpage.png` | `public/assets/images/layout/side-menu/btn-fanpage.png` |
| `{CDN}/float/1920/nap-tien.png` | `public/assets/images/layout/side-menu/btn-payment.png` |
| `{SITE}/images/banner/768/banner-2.jpg` | `public/assets/images/home/hero/bg-hero--mb.jpg` |
| `{CDN}/banner/1920/btn-video.png` | `public/assets/images/home/hero/btn-video.png` |
| `{CDN}/banner/768/btn-video.png` | `public/assets/images/home/hero/btn-video--mb.png` |
| `{CDN}/banner/1920/dot.png` | `public/assets/images/home/hero/icon-dot.png` |
| `{CDN}/banner/1920/logo-BXH.png` | `public/assets/images/home/hero/btn-ranking.png` |
| `{CDN}/banner/1920/frame.png` | `public/assets/images/home/hero/frame-download.png` |
| `{CDN}/banner/768/frame.png` | `public/assets/images/home/hero/frame-download--mb.png` |
| `{CDN}/banner/1920/btn-store.png` | `public/assets/images/home/hero/btn-appstore.png` |
| `{CDN}/banner/768/btn-store.png` | `public/assets/images/home/hero/btn-appstore--mb.png` |
| `{CDN}/banner/1920/btn-ggPlay.png` | `public/assets/images/home/hero/btn-googleplay.png` |
| `{CDN}/banner/768/btn-ggPlay.png` | `public/assets/images/home/hero/btn-googleplay--mb.png` |
| `{SITE}/videos/banner-pc.mp4` | `public/assets/videos/hero-banner--pc.mp4` |
| `{CDN}/home/768/bg.png` | `public/assets/images/home/characters/bg-characters--mb.png` |
| `{CDN}/home/1920/bg-layout.png` | `public/assets/images/home/characters/bg-characters.png` |
| `{CDN}/home/1920/title-des.png` | `public/assets/images/home/characters/title-description.png` |
| `{CDN}/home/1920/title-skill.png` | `public/assets/images/home/characters/title-skill.png` |
| `{CDN}/home/1920/btn-play.png` | `public/assets/images/home/characters/btn-play.png` |
| `{SITE}/images/home/1920/bg-des-skill.png` | `public/assets/images/home/characters/bg-skill-tooltip.png` |
| `{CDN}/ob/768/title.png` | `public/assets/images/home/characters/title-playstyle--mb.png` |
| `{CDN}/dacsac/768/bg-layout.png` | `public/assets/images/home/features/bg-features--mb.png` |
| `{CDN}/dacsac/1920/title.png` | `public/assets/images/home/features/title-features.png` |
| `{CDN}/dacsac/768/title.png` | `public/assets/images/home/features/title-features--mb.png` |
| `{CDN}/dacsac/768/note-slide.png` | `public/assets/images/home/features/icon-dot.png` |
| `{CDN}/dacsac/768/noteActive-slide.png` | `public/assets/images/home/features/icon-dot-active.png` |
| `{CDN}/news/1920/bg-layout.png` | `public/assets/images/home/news/bg-news.png` |
| `{CDN}/news/768/bg-layout.png` | `public/assets/images/home/news/bg-news--mb.png` |
| `{CDN}/news/1920/title.png` | `public/assets/images/home/news/title-news.png` |
| `{CDN}/news/768/title.png` | `public/assets/images/home/news/title-news--mb.png` |
| `{CDN}/news/768/them.png` | `public/assets/images/home/news/btn-more.png` |
| `{CDN}/news/768/thumb-post.png` | `public/assets/images/common/img-post-default.png` |
| `{CDN}/tin-tuc/1920/bg-layout.png` | `public/assets/images/news/bg-news-list.png` |
| `{CDN}/tin-tuc/768/bg-layout.png` | `public/assets/images/news/bg-news-list--mb.png` |
| `{CDN}/detail/1920/bg-layout.png` | `public/assets/images/news/bg-news-detail.png` |
| `{CDN}/rank/1920/bg-layout.png` | `public/assets/images/ranking/bg-ranking.png` |
| `{CDN}/rank/768/bg-layout.png` | `public/assets/images/ranking/bg-ranking--mb.png` |
| `{CDN}/rank/1920/BXH.png` | `public/assets/images/ranking/title-ranking.png` |
| `{CDN}/rank/768/BXH.png` | `public/assets/images/ranking/title-ranking--mb.png` |
| `{CDN}/rank/1920/frame-BXH.png` | `public/assets/images/ranking/frame-ranking.png` |
| `{CDN}/rank/768/frame-BXH.png` | `public/assets/images/ranking/frame-ranking--mb.png` |
| `https://static-cmshub.vtvlive.vn/23/web/d48040072ebf9cc9ac382e57c7e8af82-24-1200x1200.png` | `public/assets/mock/slides/slide-01.png` |
| `https://static-cmshub.vtvlive.vn/23/web/9cd282dc82b1eadff11779631e97bec0-17-1200x1200.png` | `public/assets/mock/slides/slide-02.png` |
| `https://static-cmshub.vtvlive.vn/23/web/482f2e44c4ae641b8a53483b0d721884-14-1200x1200-%281%29.png` | `public/assets/mock/slides/slide-03.png` |
| `https://static-cmshub.vtvlive.vn/23/web/0644ec41b0fc85f5e5f24add0ca210d0-Than-Ma-Loan-Vu.png` | `public/assets/mock/config/img-qrcode.png` |
| `https://static-cmshub.vtvlive.vn/23/web/d3e66f4ec82ef5f7646fb8910cf77548-768x300.jpg` | `public/assets/mock/posts/post-cover-01.jpg` |
| `{SITE}/images/rank/768/btn-active-1.png` | `public/assets/images/ranking/btn-tab-1.png` |
| `{CDN}/rank/768/rank-1.png` | `public/assets/images/ranking/icon-top-1.png` |
| `{SITE}/images/rank/768/btn-active-2.png` | `public/assets/images/ranking/btn-tab-2.png` |
| `{CDN}/rank/768/rank-2.png` | `public/assets/images/ranking/icon-top-2.png` |
| `{SITE}/images/rank/768/btn-active-3.png` | `public/assets/images/ranking/btn-tab-3.png` |
| `{CDN}/rank/768/rank-3.png` | `public/assets/images/ranking/icon-top-3.png` |
| `{CDN}/dacsac/1920/banner-1.webp` | `public/assets/images/home/features/img-feature-1.webp` |
| `{CDN}/dacsac/768/banner-1.jpg` | `public/assets/images/home/features/img-feature-1--mb.jpg` |
| `{CDN}/dacsac/1920/banner-2.webp` | `public/assets/images/home/features/img-feature-2.webp` |
| `{CDN}/dacsac/768/banner-2.jpg` | `public/assets/images/home/features/img-feature-2--mb.jpg` |
| `{CDN}/dacsac/1920/banner-3.webp` | `public/assets/images/home/features/img-feature-3.webp` |
| `{CDN}/dacsac/768/banner-3.jpg` | `public/assets/images/home/features/img-feature-3--mb.jpg` |
| `{CDN}/dacsac/1920/banner-4.webp` | `public/assets/images/home/features/img-feature-4.webp` |
| `{CDN}/dacsac/768/banner-4.jpg` | `public/assets/images/home/features/img-feature-4--mb.jpg` |
| `{CDN}/home/768/long-diem/Long-diem.png` | `public/assets/images/home/characters/character-01/thumb.png` |
| `{CDN}/home/768/long-diem/Long-diem-active.png` | `public/assets/images/home/characters/character-01/thumb-active.png` |
| `{CDN}/home/1920/long-diem/name-long-diem.png` | `public/assets/images/home/characters/character-01/name.png` |
| `{CDN}/home/1920/long-diem/ART.png` | `public/assets/images/home/characters/character-01/art.png` |
| `{CDN}/home/768/long-diem/ART.png` | `public/assets/images/home/characters/character-01/art--mb.png` |
| `{CDN}/home/768/long-diem/skill-1.png` | `public/assets/images/home/characters/character-01/skill-1.png` |
| `{CDN}/home/768/long-diem/skill-2.png` | `public/assets/images/home/characters/character-01/skill-2.png` |
| `{CDN}/home/768/long-diem/skill-3.png` | `public/assets/images/home/characters/character-01/skill-3.png` |
| `{CDN}/home/768/long-diem/skill-4.png` | `public/assets/images/home/characters/character-01/skill-4.png` |
| `{CDN}/ob/1920/long-diem/name-long-diem.png` | `public/assets/images/home/characters/character-01/info--mb.png` |
| `{CDN}/ob/1920/long-diem/btn.png` | `public/assets/images/home/characters/character-01/btn-playstyle--mb.png` |
| `{CDN}/home/1920/long-diem-video.mp4` | `public/assets/videos/characters-skill-01--pc.mp4` |
| `{CDN}/home/768/cam-ca/cam-Ca.png` | `public/assets/images/home/characters/character-02/thumb.png` |
| `{CDN}/home/768/cam-ca/cam-Ca-active.png` | `public/assets/images/home/characters/character-02/thumb-active.png` |
| `{CDN}/home/1920/cam-ca/name-cam-ca.png` | `public/assets/images/home/characters/character-02/name.png` |
| `{CDN}/home/1920/cam-ca/ART.png` | `public/assets/images/home/characters/character-02/art.png` |
| `{CDN}/home/768/cam-ca/ART.png` | `public/assets/images/home/characters/character-02/art--mb.png` |
| `{CDN}/home/768/cam-ca/skill-1.png` | `public/assets/images/home/characters/character-02/skill-1.png` |
| `{CDN}/home/768/cam-ca/skill-2.png` | `public/assets/images/home/characters/character-02/skill-2.png` |
| `{CDN}/home/768/cam-ca/skill-3.png` | `public/assets/images/home/characters/character-02/skill-3.png` |
| `{CDN}/home/768/cam-ca/skill-4.png` | `public/assets/images/home/characters/character-02/skill-4.png` |
| `{CDN}/ob/1920/cam-ca/name-cam-ca.png` | `public/assets/images/home/characters/character-02/info--mb.png` |
| `{CDN}/ob/1920/cam-ca/btn.png` | `public/assets/images/home/characters/character-02/btn-playstyle--mb.png` |
| `{CDN}/home/1920/cam-ca-video.mp4` | `public/assets/videos/characters-skill-02--pc.mp4` |
| `{CDN}/home/768/toan-co/toan-Co.png` | `public/assets/images/home/characters/character-03/thumb.png` |
| `{CDN}/home/768/toan-co/toan-Co-active.png` | `public/assets/images/home/characters/character-03/thumb-active.png` |
| `{CDN}/home/1920/toan-co/name-toan-co.png` | `public/assets/images/home/characters/character-03/name.png` |
| `{CDN}/home/1920/toan-co/ART.png` | `public/assets/images/home/characters/character-03/art.png` |
| `{CDN}/home/768/toan-co/ART.png` | `public/assets/images/home/characters/character-03/art--mb.png` |
| `{CDN}/home/768/toan-co/skill-1.png` | `public/assets/images/home/characters/character-03/skill-1.png` |
| `{CDN}/home/768/toan-co/skill-2.png` | `public/assets/images/home/characters/character-03/skill-2.png` |
| `{CDN}/home/768/toan-co/skill-3.png` | `public/assets/images/home/characters/character-03/skill-3.png` |
| `{CDN}/home/768/toan-co/skill-4.png` | `public/assets/images/home/characters/character-03/skill-4.png` |
| `{CDN}/ob/1920/toan-co/name-toan-co.png` | `public/assets/images/home/characters/character-03/info--mb.png` |
| `{CDN}/ob/1920/toan-co/btn.png` | `public/assets/images/home/characters/character-03/btn-playstyle--mb.png` |
| `{CDN}/home/1920/toan-co-video.mp4` | `public/assets/videos/characters-skill-03--pc.mp4` |
| `{CDN}/home/768/nguyet-khoi/nguyet-khoi.png` | `public/assets/images/home/characters/character-04/thumb.png` |
| `{CDN}/home/768/nguyet-khoi/nguyet-khoi-active.png` | `public/assets/images/home/characters/character-04/thumb-active.png` |
| `{CDN}/home/1920/nguyet-khoi/name-nguyet-khoi.png` | `public/assets/images/home/characters/character-04/name.png` |
| `{CDN}/home/1920/nguyet-khoi/ART.png` | `public/assets/images/home/characters/character-04/art.png` |
| `{CDN}/home/768/nguyet-khoi/ART.png` | `public/assets/images/home/characters/character-04/art--mb.png` |
| `{CDN}/home/768/nguyet-khoi/skill-1.png` | `public/assets/images/home/characters/character-04/skill-1.png` |
| `{CDN}/home/768/nguyet-khoi/skill-2.png` | `public/assets/images/home/characters/character-04/skill-2.png` |
| `{CDN}/home/768/nguyet-khoi/skill-3.png` | `public/assets/images/home/characters/character-04/skill-3.png` |
| `{CDN}/home/768/nguyet-khoi/skill-4.png` | `public/assets/images/home/characters/character-04/skill-4.png` |
| `{CDN}/ob/1920/nguyet-khoi/name-nguyet-khoi.png` | `public/assets/images/home/characters/character-04/info--mb.png` |
| `{CDN}/ob/1920/nguyet-khoi/btn.png` | `public/assets/images/home/characters/character-04/btn-playstyle--mb.png` |
| `{CDN}/home/1920/nguyet-khoi-video.mp4` | `public/assets/videos/characters-skill-04--pc.mp4` |
| `https://static-cmshub.vtvlive.vn/23/web/880fe7aa...-output.lin-(1).png` | `public/assets/mock/config/icon-app.png` |
| `public/favicon/favicon.ico` (repo gốc) | `public/favicon.ico` |
| `public/favicon/apple-touch-icon.png` (repo gốc) | `public/favicon.png` |

Các file `android-chrome-*`, `favicon-16x16`, `favicon-32x32`, `site.webmanifest` của repo gốc không được tham chiếu nên đã bỏ.