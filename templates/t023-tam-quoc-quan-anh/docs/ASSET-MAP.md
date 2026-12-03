# Bảng ánh xạ asset: source gốc -> template

Cột trái là đường dẫn trong repo gốc (`_sources/t203-homepage`), cột phải là đường dẫn
trong template. Chỉ các file mà trang chủ, trang tin và chi tiết tin thực sự dùng mới được
chép sang. Quy ước đặt tên: xem [NAMING.md](NAMING.md) và [../../STANDARD.md](../../STANDARD.md) mục 7.
Số thứ tự `character-0N` của mỗi phe theo thứ tự tướng trong `src/content/characters.ts`.

| File gốc | File trong template |
|---|---|
| `src/fonts/LibertinusSans-Regular.woff` | `public/assets/fonts/libertinus-sans-regular.woff` |
| `src/fonts/LibertinusSans-Regular.woff2` | `public/assets/fonts/libertinus-sans-regular.woff2` |
| `src/fonts/FzEvilEmpire.woff` | `public/assets/fonts/fz-evil-empire.woff` |
| `src/fonts/FzEvilEmpire.woff2` | `public/assets/fonts/fz-evil-empire.woff2` |
| `src/fonts/FzGameBr.woff` | `public/assets/fonts/fz-game-br.woff` |
| `src/fonts/FzGameBr.woff2` | `public/assets/fonts/fz-game-br.woff2` |
| `src/assets/header/1920/logo-game.png` | `public/assets/images/common/logo-game.png` |
| `src/assets/header/768/logo-game.png` | `public/assets/images/common/logo-game--mb.png` |
| `src/assets/header/1920/game-name.png` | `public/assets/images/common/text-game-name.png` |
| `src/assets/header/768/game-name.png` | `public/assets/images/common/text-game-name--mb.png` |
| `src/assets/header/1920/active-menu-link.png` | `public/assets/images/layout/top-nav/icon-menu-active.png` |
| `src/assets/header/768/btn-tai-ngay.png` | `public/assets/images/layout/mobile-header/btn-payment--mb.png` |
| `src/assets/header/768/bg-btn-menu.png` | `public/assets/images/layout/mobile-header/bg-btn-menu--mb.png` |
| `src/assets/header/768/khung-menu.png` | `public/assets/images/layout/mobile-menu/frame-menu--mb.png` |
| `src/assets/float/float-bg.png` | `public/assets/images/layout/side-menu/bg-side-menu.png` |
| `src/assets/float/fb.png` | `public/assets/images/layout/side-menu/icon-facebook.png` |
| `src/assets/float/group.png` | `public/assets/images/layout/side-menu/icon-group.png` |
| `src/assets/float/youtube.png` | `public/assets/images/layout/side-menu/icon-youtube.png` |
| `src/assets/float/tiktok.png` | `public/assets/images/layout/side-menu/icon-tiktok.png` |
| `src/assets/banner/1920/banner.png` | `public/assets/images/home/hero/bg-hero.png` |
| `src/assets/banner/768/banner.png` | `public/assets/images/home/hero/bg-hero--mb.png` |
| `src/assets/banner/1920/logo-banner.png` | `public/assets/images/home/hero/logo-hero.png` |
| `src/assets/banner/1920/title.png` | `public/assets/images/home/hero/title-hero.png` |
| `src/assets/banner/768/title.png` | `public/assets/images/home/hero/title-hero--mb.png` |
| `src/assets/banner/1920/btn-play.png` | `public/assets/images/home/hero/btn-play-trailer.png` |
| `src/assets/banner/768/btn-play.png` | `public/assets/images/home/hero/btn-play-trailer--mb.png` |
| `src/assets/banner/1920/frame-download.png` | `public/assets/images/home/hero/frame-download.png` |
| `src/assets/banner/1920/qr.png` | `public/assets/images/home/hero/img-qrcode.png` |
| `src/assets/banner/1920/btn-appstore.png` | `public/assets/images/home/hero/btn-appstore.png` |
| `src/assets/banner/1920/btn-googleplay.png` | `public/assets/images/home/hero/btn-googleplay.png` |
| `src/assets/banner/1920/btn-naptien.png` | `public/assets/images/home/hero/btn-payment.png` |
| `src/assets/banner/1920/btn-apk.png` | `public/assets/images/home/hero/btn-apk.png` |
| `src/assets/banner/768/btn-tai.png` | `public/assets/images/home/hero/btn-download--mb.png` |
| `src/assets/banner/1920/tai-ngay.png` | `public/assets/images/home/hero/btn-play-now.png` |
| `src/assets/banner/1920/logo-18.png` | `public/assets/images/home/hero/badge-age-18.png` |
| `src/assets/news/1920/banner.png` | `public/assets/images/common/bg-news.png` |
| `src/assets/news/768/banner.jpg` | `public/assets/images/common/bg-news--mb.jpg` |
| `src/assets/news/1920/art.png` | `public/assets/images/home/news/img-news-character.png` |
| `src/assets/news/1920/title.png` | `public/assets/images/common/title-news.png` |
| `src/assets/news/768/title.png` | `public/assets/images/common/title-news--mb.png` |
| `src/assets/news/1920/frame.png` | `public/assets/images/home/news/frame-news.png` |
| `src/assets/news/1920/note.png` | `public/assets/images/home/news/icon-more.png` |
| `src/assets/news/dot-news-slider.png` | `public/assets/images/home/news/icon-dot.png` |
| `src/assets/news/active-dot-news-slider.png` | `public/assets/images/home/news/icon-dot-active.png` |
| `src/assets/news/1920/btn-quay-lai.png` | `public/assets/images/news/btn-back.png` |
| `src/assets/news/768/btn-quay-lai.png` | `public/assets/images/news/btn-back--mb.png` |
| `src/assets/news/1920/tab-active.png` | `public/assets/images/news/bg-tab-active.png` |
| `src/assets/news/1920/note-post.png` | `public/assets/images/news/icon-post.png` |
| `src/assets/news/1920/note-post-hover.png` | `public/assets/images/news/icon-post-hover.png` |
| `src/assets/news/1920/pagiantion/frame.png` | `public/assets/images/news/frame-page.png` |
| `src/assets/news/1920/pagiantion/frame-xs.png` | `public/assets/images/news/frame-page-number.png` |
| `src/assets/news/1920/pagiantion/frame-xs-active.png` | `public/assets/images/news/frame-page-number-active.png` |
| `src/assets/art-page/1920/banner.png` | `public/assets/images/home/characters/bg-characters.png` |
| `src/assets/art-page/768/banner.jpg` | `public/assets/images/home/characters/bg-characters--mb.jpg` |
| `src/assets/art-page/1920/title.png` | `public/assets/images/home/characters/title-characters.png` |
| `src/assets/art-page/768/title.png` | `public/assets/images/home/characters/title-characters--mb.png` |
| `src/assets/art-page/1920/btn-slide.png` | `public/assets/images/home/characters/btn-slide.png` |
| `src/assets/art-page/1920/line-sect.png` | `public/assets/images/home/characters/line-factions.png` |
| `src/assets/rank-page/1920/bannerRank.png` | `public/assets/images/home/ranking/bg-ranking.png` |
| `src/assets/rank-page/768/bg-768.jpg` | `public/assets/images/home/ranking/bg-ranking--mb.jpg` |
| `src/assets/rank-page/1920/TitlePage.png` | `public/assets/images/home/ranking/title-ranking.png` |
| `src/assets/rank-page/1920/bg-rank.png` | `public/assets/images/home/ranking/frame-table.png` |
| `src/assets/rank-page/768/bg-rank-768.png` | `public/assets/images/home/ranking/frame-table--mb.png` |
| `src/assets/rank-page/1920/bt-all-server.png` | `public/assets/images/home/ranking/btn-tab-active.png` |
| `src/assets/rank-page/1920/bt-cum.png` | `public/assets/images/home/ranking/btn-tab-inactive.png` |
| `src/assets/rank-page/1920/top1.png` | `public/assets/images/home/ranking/icon-top-1.png` |
| `src/assets/rank-page/1920/top2.png` | `public/assets/images/home/ranking/icon-top-2.png` |
| `src/assets/rank-page/1920/top3.png` | `public/assets/images/home/ranking/icon-top-3.png` |
| `src/assets/slider/1920/background.jpg` | `public/assets/images/home/gallery/bg-gallery.jpg` |
| `src/assets/slider/768/background.jpg` | `public/assets/images/home/gallery/bg-gallery--mb.jpg` |
| `src/assets/slider/1920/title.png` | `public/assets/images/home/gallery/title-gallery.png` |
| `src/assets/slider/768/title.png` | `public/assets/images/home/gallery/title-gallery--mb.png` |
| `src/assets/slider/1920/button_left.png` | `public/assets/images/home/gallery/btn-prev.png` |
| `src/assets/slider/768/button_left.png` | `public/assets/images/home/gallery/btn-prev--mb.png` |
| `src/assets/slider/1920/button_right.png` | `public/assets/images/home/gallery/btn-next.png` |
| `src/assets/slider/768/button_right.png` | `public/assets/images/home/gallery/btn-next--mb.png` |
| `src/assets/slider/dot-slider.png` | `public/assets/images/home/gallery/icon-dot.png` |
| `src/assets/slider/active-dot-slider.png` | `public/assets/images/home/gallery/icon-dot-active.png` |
| `src/assets/slider/1920/slide-1.png` | `public/assets/images/home/gallery/img-slide-01.png` |
| `src/assets/slider/768/slide-1.png` | `public/assets/images/home/gallery/img-slide-01--mb.png` |
| `src/assets/slider/1920/slide-2.png` | `public/assets/images/home/gallery/img-slide-02.png` |
| `src/assets/slider/768/slide-2.png` | `public/assets/images/home/gallery/img-slide-02--mb.png` |
| `src/assets/slider/1920/slide-3.png` | `public/assets/images/home/gallery/img-slide-03.png` |
| `src/assets/slider/768/slide-3.png` | `public/assets/images/home/gallery/img-slide-03--mb.png` |
| `src/assets/slider/1920/slide-4.png` | `public/assets/images/home/gallery/img-slide-04.png` |
| `src/assets/slider/768/slide-4.png` | `public/assets/images/home/gallery/img-slide-04--mb.png` |
| `src/assets/slider/1920/slide-5.png` | `public/assets/images/home/gallery/img-slide-05.png` |
| `src/assets/slider/768/slide-5.png` | `public/assets/images/home/gallery/img-slide-05--mb.png` |
| `src/assets/art-page/1920/sect/nguy.png` | `public/assets/images/home/characters/nguy/faction.png` |
| `src/assets/art-page/1920/art/nguy/chan-co.png` | `public/assets/images/home/characters/nguy/character-01/art.png` |
| `src/assets/art-page/768/art/nguy/chan-co.png` | `public/assets/images/home/characters/nguy/character-01/art--mb.png` |
| `src/assets/art-page/1920/art/nguy/quach-gia.png` | `public/assets/images/home/characters/nguy/character-02/art.png` |
| `src/assets/art-page/768/art/nguy/quach-gia.png` | `public/assets/images/home/characters/nguy/character-02/art--mb.png` |
| `src/assets/art-page/1920/art/nguy/tan-hien-anh.png` | `public/assets/images/home/characters/nguy/character-03/art.png` |
| `src/assets/art-page/768/art/nguy/tan-hien-anh.png` | `public/assets/images/home/characters/nguy/character-03/art--mb.png` |
| `src/assets/art-page/1920/art/nguy/tao-nhan.png` | `public/assets/images/home/characters/nguy/character-04/art.png` |
| `src/assets/art-page/768/art/nguy/tao-nhan.png` | `public/assets/images/home/characters/nguy/character-04/art--mb.png` |
| `src/assets/art-page/1920/art/nguy/truong-lieu.png` | `public/assets/images/home/characters/nguy/character-05/art.png` |
| `src/assets/art-page/768/art/nguy/truong-lieu.png` | `public/assets/images/home/characters/nguy/character-05/art--mb.png` |
| `src/assets/art-page/1920/sect/thuc.png` | `public/assets/images/home/characters/thuc/faction.png` |
| `src/assets/art-page/1920/art/thuc/gia-cat-luong.png` | `public/assets/images/home/characters/thuc/character-01/art.png` |
| `src/assets/art-page/768/art/thuc/gia-cat-luong.png` | `public/assets/images/home/characters/thuc/character-01/art--mb.png` |
| `src/assets/art-page/1920/art/thuc/hoang-nguyet-anh.png` | `public/assets/images/home/characters/thuc/character-02/art.png` |
| `src/assets/art-page/768/art/thuc/hoang-nguyet-anh.png` | `public/assets/images/home/characters/thuc/character-02/art--mb.png` |
| `src/assets/art-page/1920/art/thuc/quan-vu.png` | `public/assets/images/home/characters/thuc/character-03/art.png` |
| `src/assets/art-page/768/art/thuc/quan-vu.png` | `public/assets/images/home/characters/thuc/character-03/art--mb.png` |
| `src/assets/art-page/1920/art/thuc/trieu-van.png` | `public/assets/images/home/characters/thuc/character-04/art.png` |
| `src/assets/art-page/768/art/thuc/trieu-van.png` | `public/assets/images/home/characters/thuc/character-04/art--mb.png` |
| `src/assets/art-page/1920/art/thuc/truong-phi.png` | `public/assets/images/home/characters/thuc/character-05/art.png` |
| `src/assets/art-page/768/art/thuc/truong-phi.png` | `public/assets/images/home/characters/thuc/character-05/art--mb.png` |
| `src/assets/art-page/1920/sect/ngo.png` | `public/assets/images/home/characters/ngo/faction.png` |
| `src/assets/art-page/1920/art/ngo/chu-du.png` | `public/assets/images/home/characters/ngo/character-01/art.png` |
| `src/assets/art-page/768/art/ngo/chu-du.png` | `public/assets/images/home/characters/ngo/character-01/art--mb.png` |
| `src/assets/art-page/1920/art/ngo/hoang-cai.png` | `public/assets/images/home/characters/ngo/character-02/art.png` |
| `src/assets/art-page/768/art/ngo/hoang-cai.png` | `public/assets/images/home/characters/ngo/character-02/art--mb.png` |
| `src/assets/art-page/1920/art/ngo/thai-tu-su.png` | `public/assets/images/home/characters/ngo/character-03/art.png` |
| `src/assets/art-page/768/art/ngo/thai-tu-su.png` | `public/assets/images/home/characters/ngo/character-03/art--mb.png` |
| `src/assets/art-page/1920/art/ngo/ton-sach.png` | `public/assets/images/home/characters/ngo/character-04/art.png` |
| `src/assets/art-page/768/art/ngo/ton-sach.png` | `public/assets/images/home/characters/ngo/character-04/art--mb.png` |
| `src/assets/art-page/1920/art/ngo/ton-thuong-huong.png` | `public/assets/images/home/characters/ngo/character-05/art.png` |
| `src/assets/art-page/768/art/ngo/ton-thuong-huong.png` | `public/assets/images/home/characters/ngo/character-05/art--mb.png` |
| `src/assets/art-page/1920/sect/than.png` | `public/assets/images/home/characters/than/faction.png` |
| `src/assets/art-page/1920/art/than/dieu-thuyen.png` | `public/assets/images/home/characters/than/character-01/art.png` |
| `src/assets/art-page/768/art/than/dieu-thuyen.png` | `public/assets/images/home/characters/than/character-01/art--mb.png` |
| `src/assets/art-page/1920/art/than/hoa-da.png` | `public/assets/images/home/characters/than/character-02/art.png` |
| `src/assets/art-page/768/art/than/hoa-da.png` | `public/assets/images/home/characters/than/character-02/art--mb.png` |
| `src/assets/art-page/1920/art/than/ma-sieu.png` | `public/assets/images/home/characters/than/character-03/art.png` |
| `src/assets/art-page/768/art/than/ma-sieu.png` | `public/assets/images/home/characters/than/character-03/art--mb.png` |
| `src/assets/art-page/1920/art/than/quan-vu.png` | `public/assets/images/home/characters/than/character-04/art.png` |
| `src/assets/art-page/768/art/than/quan-vu.png` | `public/assets/images/home/characters/than/character-04/art--mb.png` |
| `src/assets/art-page/1920/art/than/thai-van-co.png` | `public/assets/images/home/characters/than/character-05/art.png` |
| `src/assets/art-page/768/art/than/thai-van-co.png` | `public/assets/images/home/characters/than/character-05/art--mb.png` |
| `src/assets/art-page/1920/art/than/vien-thieu.png` | `public/assets/images/home/characters/than/character-06/art.png` |
| `src/assets/art-page/768/art/than/vien-thieu.png` | `public/assets/images/home/characters/than/character-06/art--mb.png` |
| `src/assets/art-page/1920/sect/ma.png` | `public/assets/images/home/characters/ma/faction.png` |
| `src/assets/art-page/1920/art/ma/chuc-dung.png` | `public/assets/images/home/characters/ma/character-05/art.png` |
| `src/assets/art-page/768/art/ma/chuc-dung.png` | `public/assets/images/home/characters/ma/character-05/art--mb.png` |
| `src/assets/art-page/1920/art/ma/dien-vi.png` | `public/assets/images/home/characters/ma/character-04/art.png` |
| `src/assets/art-page/768/art/ma/dien-vi.png` | `public/assets/images/home/characters/ma/character-04/art--mb.png` |
| `src/assets/art-page/1920/art/ma/lu-bo.png` | `public/assets/images/home/characters/ma/character-01/art.png` |
| `src/assets/art-page/768/art/ma/lu-bo.png` | `public/assets/images/home/characters/ma/character-01/art--mb.png` |
| `src/assets/art-page/1920/art/ma/lu-linh-khoi.png` | `public/assets/images/home/characters/ma/character-02/art.png` |
| `src/assets/art-page/768/art/ma/lu-linh-khoi.png` | `public/assets/images/home/characters/ma/character-02/art--mb.png` |
| `src/assets/art-page/1920/art/ma/tu-ma-y.png` | `public/assets/images/home/characters/ma/character-03/art.png` |
| `src/assets/art-page/768/art/ma/tu-ma-y.png` | `public/assets/images/home/characters/ma/character-03/art--mb.png` |
| `public/favicon/*` | `public/favicon/*` (giữ nguyên) |

## Asset lấy từ nguồn ngoài (chỉ dùng cho mock)

| Nguồn | File trong template | Ghi chú |
|---|---|---|
| `static-cmshub.vtvlive.vn/31/web/*-1-1100x562.jpg` | `public/assets/mock/slides/slide-01.jpg` | Slide của section Tin Tức |
| `static-cmshub.vtvlive.vn/31/web/*-QR-Code.png` | `public/assets/mock/config/img-qrcode.png` | Ảnh QR trong API config |
| `static-cmshub.vtvlive.vn/31/web/*-1200c628.jpg` | `public/assets/mock/posts/post-cover-01.jpg` | Ảnh trong bài viết mock |

## Asset bản gốc có nhưng không dùng (không chép)

`banner/*/banner.jpg`, `banner/1920/icon-app.png`, `news/1920/note-active.png`,
`news/1920/note-disable.png`, `rank-page/768/bt_*_768.png`, `rank-page/dropdown.png`,
`rank-page/bg-dropdown.png`, `footer/*` (footer do widget Vplay render), `public/vite.svg`.