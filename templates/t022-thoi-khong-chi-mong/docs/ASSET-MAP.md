# Bảng ánh xạ asset: source gốc -> template

Cột trái là đường dẫn trong repo gốc (`_sources/t022-web`), cột phải là đường dẫn trong template.
Chỉ các file mà trang chủ, trang tin và chi tiết tin thực sự dùng mới được chép sang
(asset của landing và của các popup không dùng tới thì bỏ). Tên file gốc có hậu tố băm của Vite
(vd `-BBE1Bxq1`) đã được bỏ. Quy ước đặt tên: xem [NAMING.md](NAMING.md).

| File gốc | File trong template |
|---|---|
| `wwwroot/Home/assets/icon.png` | `public/assets/images/common/icon-app.png` |
| `wwwroot/Home/assets/logo-qrDkdlwC.png` | `public/assets/images/common/logo-game.png` |
| `wwwroot/Home/assets/logo18.jpg` | `public/assets/images/common/badge-age-18.jpg` |
| `wwwroot/Home/assets/text-p1-pc-QYJtyEMG.png` | `public/assets/images/common/text-slogan.png` |
| `wwwroot/Home/assets/text-p1-IZ2bIlzp.png` | `public/assets/images/common/text-slogan--mb.png` |
| `wwwroot/Home/assets/icon-play-DAjO7mpu.png` | `public/assets/images/common/icon-play.png` |
| `wwwroot/Home/assets/bg-btn3-0W9RgUy9.png` | `public/assets/images/common/bg-btn-light.png` |
| `wwwroot/Home/assets/bg-btn3-mb-Bod3MU_c.png` | `public/assets/images/common/bg-btn-light-active.png` |
| `wwwroot/Home/assets/FzHGame_Full-CutR8A1b.ttf` | `public/assets/fonts/fzh-game-full.ttf` |
| `wwwroot/Home/assets/btn-download-DkPQercp.png` | `public/assets/images/layout/mobile-header/btn-download.png` |
| `wwwroot/Home/assets/bg-menu-BuzlE4lD.jpg` | `public/assets/images/layout/mobile-menu/bg-mobile-menu.jpg` |
| `wwwroot/Home/assets/bg-menu-right-4baRxiRr.png` | `public/assets/images/layout/side-menu/bg-side-menu.png` |
| `wwwroot/Home/assets/btn-charge-DDAxfp7W.png` | `public/assets/images/layout/side-menu/btn-payment.png` |
| `wwwroot/Home/assets/img-qrcode-CEZwIG1a.png` | `public/assets/images/layout/side-menu/img-qrcode.png` |
| `wwwroot/Home/assets/ios-download-Df-iZv7y.png` | `public/assets/images/layout/side-menu/btn-ios.png` |
| `wwwroot/Home/assets/android-download-B5qh9GR9.png` | `public/assets/images/layout/side-menu/btn-android.png` |
| `wwwroot/Home/assets/apk-download-D9k1a2md.png` | `public/assets/images/layout/side-menu/btn-apk.png` |
| `wwwroot/Home/assets/pc-download-CJZUAHKA.png` | `public/assets/images/layout/side-menu/btn-pc.png` |
| `wwwroot/Home/assets/btn-bxh-Ddv0shYY.png` | `public/assets/images/layout/section-nav/btn-ranking.png` |
| `wwwroot/Home/assets/bg-page-BBE1Bxq1.jpg` | `public/assets/images/home/bg-home.jpg` |
| `wwwroot/Home/assets/bg-page-mb-DTnMYhkW.jpg` | `public/assets/images/home/bg-home--mb.jpg` |
| `wwwroot/Home/assets/bg-slide-BSRHW9DP.png` | `public/assets/images/home/announcement/frame-panel.png` |
| `wwwroot/Home/assets/bg-slide-mb-B2nUP7fU.png` | `public/assets/images/home/announcement/frame-panel--mb.png` |
| `wwwroot/Home/assets/bg-menu-center-DP4wKmDF.png` | `public/assets/images/home/announcement/bg-download.png` |
| `wwwroot/Home/assets/ios-download2-CQ3yfPSJ.png` | `public/assets/images/home/announcement/btn-ios.png` |
| `wwwroot/Home/assets/android-download2-bUHBOdnT.png` | `public/assets/images/home/announcement/btn-android.png` |
| `wwwroot/Home/assets/apk-download2-DFteuvQa.png` | `public/assets/images/home/announcement/btn-apk.png` |
| `wwwroot/Home/assets/img-slide-top-Der-GGeQ.jpg` | `public/assets/images/home/announcement/img-slide-default.jpg` |
| `wwwroot/Home/assets/bg-btn2-C-IXMJhw.png` | `public/assets/images/home/announcement/bg-btn-event.png` |
| `wwwroot/Home/assets/icon-charge-CjGV5m51.png` | `public/assets/images/home/announcement/icon-payment.png` |
| `wwwroot/Home/assets/news.png` | `public/assets/images/home/announcement/icon-news-more.png` |
| `wwwroot/Home/assets/text-p3-pc-CQjeYN00.png` | `public/assets/images/home/characters/title-characters.png` |
| `wwwroot/Home/assets/bg-float-p4-By3XMqd9.png` | `public/assets/images/home/characters/bg-artifact-glow.png` |
| `wwwroot/Home/assets/text-p4-pc-mTthOAQE.png` | `public/assets/images/home/features/title-features.png` |
| `wwwroot/Home/assets/btn-prev-p4-BdXIoBas.png` | `public/assets/images/home/features/btn-arrow-prev--mb.png` |
| `wwwroot/Home/assets/btn-next-p4-dwFYOWXs.png` | `public/assets/images/home/features/btn-arrow-next--mb.png` |
| `wwwroot/Home/assets/text-p5-pc-sJzHSn_G.png` | `public/assets/images/home/ranking/title-ranking.png` |
| `wwwroot/Home/assets/bg-bxh-DiWSMu9r.png` | `public/assets/images/home/ranking/bg-ranking-table.png` |
| `wwwroot/Home/assets/icon-top1-BHWbqLUN.png` | `public/assets/images/home/ranking/icon-top-1.png` |
| `wwwroot/Home/assets/icon-top2-tZ9M45z_.png` | `public/assets/images/home/ranking/icon-top-2.png` |
| `wwwroot/Home/assets/icon-top3-BVqzCKlo.png` | `public/assets/images/home/ranking/icon-top-3.png` |
| `wwwroot/Home/assets/bg-news-OkR6VhAZ.jpg` | `public/assets/images/news/bg-news.jpg` |
| `wwwroot/Home/assets/bg-news-mb-C6ptRJYD.jpg` | `public/assets/images/news/bg-news--mb.jpg` |
| `wwwroot/Home/assets/left-cor-VCahIHdU.png` | `public/assets/images/news/frame-corner-left.png` |
| `wwwroot/Home/assets/right-cor-D0aFsfxK.png` | `public/assets/images/news/frame-corner-right.png` |
| `wwwroot/Home/assets/char-than-uy-D1oZx5ip.png` | `public/assets/images/home/characters/character-01/art.png` |
| `wwwroot/Home/assets/skill-than-uy-CwJMhO3I.png` | `public/assets/images/home/characters/character-01/skill.png` |
| `wwwroot/Home/assets/prop-than-uy-CfN0s5CU.png` | `public/assets/images/home/characters/character-01/info.png` |
| `wwwroot/Home/assets/icon-class8-DiNaqwj5.png` | `public/assets/images/home/characters/character-01/thumb.png` |
| `wwwroot/Home/assets/char-quan-son-DC7Dcmkn.png` | `public/assets/images/home/characters/character-02/art.png` |
| `wwwroot/Home/assets/skill-quan-son-BRNM1nRC.png` | `public/assets/images/home/characters/character-02/skill.png` |
| `wwwroot/Home/assets/prop-quan-son-CVku-mvg.png` | `public/assets/images/home/characters/character-02/info.png` |
| `wwwroot/Home/assets/icon-class9-DzYiYtD-.png` | `public/assets/images/home/characters/character-02/thumb.png` |
| `wwwroot/Home/assets/char-vo-phong-C5VF2QIK.png` | `public/assets/images/home/characters/character-03/art.png` |
| `wwwroot/Home/assets/skill-vo-phong-2updaMd5.png` | `public/assets/images/home/characters/character-03/skill.png` |
| `wwwroot/Home/assets/prop-vo-phong-BbAWagzl.png` | `public/assets/images/home/characters/character-03/info.png` |
| `wwwroot/Home/assets/icon-class7-CHzFrQ2T.png` | `public/assets/images/home/characters/character-03/thumb.png` |
| `wwwroot/Home/assets/char-thien-dao-mgECiuhS.png` | `public/assets/images/home/characters/character-04/art.png` |
| `wwwroot/Home/assets/skill-thien-dao-BYNIhyRl.png` | `public/assets/images/home/characters/character-04/skill.png` |
| `wwwroot/Home/assets/prop-thien-dao-D5XK8l4q.png` | `public/assets/images/home/characters/character-04/info.png` |
| `wwwroot/Home/assets/icon-class3-DXjlPQTH.png` | `public/assets/images/home/characters/character-04/thumb.png` |
| `wwwroot/Home/assets/char-long-tuong-BfvgYl-u.png` | `public/assets/images/home/characters/character-05/art.png` |
| `wwwroot/Home/assets/skill-long-tuong-sf4F73NR.png` | `public/assets/images/home/characters/character-05/skill.png` |
| `wwwroot/Home/assets/prop-long-tuong-DnSZqMYG.png` | `public/assets/images/home/characters/character-05/info.png` |
| `wwwroot/Home/assets/icon-class2-FgJo3vl2.png` | `public/assets/images/home/characters/character-05/thumb.png` |
| `wwwroot/Home/assets/char-quynh-hoa-WUhjL2sJ.png` | `public/assets/images/home/characters/character-06/art.png` |
| `wwwroot/Home/assets/skill-quynh-hoa-bFqcz-qA.png` | `public/assets/images/home/characters/character-06/skill.png` |
| `wwwroot/Home/assets/prop-quynh-hoa-DM4rHB7y.png` | `public/assets/images/home/characters/character-06/info.png` |
| `wwwroot/Home/assets/icon-class1-CZytpkPy.png` | `public/assets/images/home/characters/character-06/thumb.png` |
| `wwwroot/Home/assets/char-vo-ton-CHxqEFUt.png` | `public/assets/images/home/characters/character-07/art.png` |
| `wwwroot/Home/assets/skill-vo-ton-BCpoDhCz.png` | `public/assets/images/home/characters/character-07/skill.png` |
| `wwwroot/Home/assets/prop-vo-ton-CPyX67dB.png` | `public/assets/images/home/characters/character-07/info.png` |
| `wwwroot/Home/assets/icon-class4-BhTWAxS8.png` | `public/assets/images/home/characters/character-07/thumb.png` |
| `wwwroot/Home/assets/char-van-anh-DU3hxH9X.png` | `public/assets/images/home/characters/character-08/art.png` |
| `wwwroot/Home/assets/skill-van-anh-Cqik0aLb.png` | `public/assets/images/home/characters/character-08/skill.png` |
| `wwwroot/Home/assets/prop-van-anh-DkOBhiTg.png` | `public/assets/images/home/characters/character-08/info.png` |
| `wwwroot/Home/assets/icon-class6-B5PIxy-G.png` | `public/assets/images/home/characters/character-08/thumb.png` |
| `wwwroot/Home/assets/char-ngoc-hu-BtTAY4TD.png` | `public/assets/images/home/characters/character-09/art.png` |
| `wwwroot/Home/assets/skill-ngoc-hu-Zr27Obla.png` | `public/assets/images/home/characters/character-09/skill.png` |
| `wwwroot/Home/assets/prop-ngoc-hu-DdEYAsWD.png` | `public/assets/images/home/characters/character-09/info.png` |
| `wwwroot/Home/assets/icon-class5-C90D-VPb.png` | `public/assets/images/home/characters/character-09/thumb.png` |
| `wwwroot/Landing/assets/item1.jpg` | `public/assets/images/home/features/img-feature-01.jpg` |
| `wwwroot/Landing/assets/item2.jpg` | `public/assets/images/home/features/img-feature-02.jpg` |
| `wwwroot/Landing/assets/item3.jpg` | `public/assets/images/home/features/img-feature-03.jpg` |
| `wwwroot/Landing/assets/item4.jpg` | `public/assets/images/home/features/img-feature-04.jpg` |
| `wwwroot/Landing/assets/item5.jpg` | `public/assets/images/home/features/img-feature-05.jpg` |
| `wwwroot/Landing/assets/item6.jpg` | `public/assets/images/home/features/img-feature-06.jpg` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d01)` | `public/assets/images/common/icon-bullet.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d02)` | `public/assets/images/common/icon-bullet-active.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d03)` | `public/assets/images/common/line-divider.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d04)` | `public/assets/images/common/btn-arrow-prev.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d05)` | `public/assets/images/common/btn-arrow-next.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d06)` | `public/assets/images/news/icon-home.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d07)` | `public/assets/images/news/icon-breadcrumb-arrow.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d08)` | `public/assets/images/layout/side-menu/icon-toggle-arrow.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d09)` | `public/assets/images/layout/side-menu/logo-zalo.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d10)` | `public/assets/images/layout/side-menu/line-social.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d12)` | `public/assets/images/common/btn-close.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d13)` | `public/assets/images/common/icon-home.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d14)` | `public/assets/images/common/icon-fanpage.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d15)` | `public/assets/images/common/icon-community.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d16)` | `public/assets/images/common/icon-payment.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d17)` | `public/assets/images/common/icon-ranking.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d18)` | `public/assets/images/common/icon-support.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d19)` | `public/assets/images/home/announcement/icon-giftcode.png` |
| `(ảnh nhúng base64 trong CSS/HTML gốc, mã d20)` | `public/assets/images/home/announcement/icon-support.png` |

## Asset lấy từ nguồn ngoài (bản gốc tải từ CDN)

| Nguồn | File trong template | Ghi chú |
|---|---|---|
| `website-assets-cdn.vtvlive.vn/.../logo-vplay-secondary.png` | `public/assets/images/common/logo-vplay-secondary.png` | Logo Vplay ở hero |
| `static-cmshub.vtvlive.vn/29/web/*-OB-3.jpg` và 2 slide khác | `public/assets/mock/slides/slide-0{1..3}.jpg` | Slide cho mock |
| `static-cmshub.vtvlive.vn/29/web/*-T022-QR.png` | `public/assets/mock/config/img-qrcode.png` | Ảnh QR cho mock |

## Asset bản gốc có tham chiếu nhưng không tồn tại

| Tham chiếu | Tình trạng |
|---|---|
| `/Home/assets/prev-icon.png`, `next-icon.png` (charactor.css) | Không có trong repo, bản live trả 404. Template bỏ hiệu ứng dùng 2 ảnh này. |
| `src/styles/swiper-bundle.min.css` | Bản live trả 404 nên Swiper chạy không có CSS mặc định; template cũng không nạp CSS của Swiper. |