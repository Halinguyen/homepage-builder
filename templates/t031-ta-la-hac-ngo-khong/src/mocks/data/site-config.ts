import type { RawSiteConfig } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — cấu hình site.
 * Khớp `data` của GET /website-api/api/frontend/config?game_id=&language_name=
 *
 * Đây là nguồn của mọi link động trên site (fanpage, nạp thẻ, tải game, QR,
 * link 5 banner, video trailer...). Ảnh QR trỏ về file local để không phụ thuộc CDN.
 * Link banner trỏ về bài viết mock trong chính site.
 */
export const MOCK_SITE_CONFIG: RawSiteConfig = {
  site_name: "Ta Là Hắc Ngộ Không | Game MMORPG Black Myth phiên bản Mobile",
  site_logo_url: "/assets/images/common/icon-app.webp",
  home_meta_title: "Ta Là Hắc Ngộ Không - Game nhập vai Black Myth phiên bản Mobile",
  home_meta_desc: "Ta Là Hắc Ngộ Không - Game nhập vai Black Myth phiên bản Mobile",
  home_meta_keywords:
    "game, mobile, nhập vai, nhap vai, mmorpg, tây du, tay du, hắc, hac, ngộ không, ngo khong, black, myth, thần thoại, than thoai",
  share_title: "Ta Là Hắc Ngộ Không - Game nhập vai Black Myth phiên bản Mobile",
  share_desc: "Game nhập vai Black Myth phiên bản Mobile",
  share_thumb: "/assets/images/common/img-share.webp",
  fb_page_link: "https://www.facebook.com/talahacngokhong",
  fb_group_link: "https://www.facebook.com/groups/talahacngokhong",
  tiktok_link: "https://www.tiktok.com/@talahacngokhong_vplay",
  page_event_url: "https://talahacngokhong.vplay.vn/landing",
  page_support_url: "https://hotrovplay.onlive.vn/",
  page_payment_url: "https://nap.onlive.vn",
  page_giftcode_url: "https://giftcode.onlive.vn",
  intro_youtube_embed_link: "https://www.youtube.com/embed/fhslOxKhst8",
  download_ios_link:
    "https://apps.apple.com/vn/app/ta-l%C3%A0-h%E1%BA%AFc-ng%E1%BB%99-kh%C3%B4ng-vplay/id6762586387",
  download_android_link:
    "https://play.google.com/store/apps/details?id=vn.vplay.taydu.t031a",
  download_apk_link:
    "https://download.vplay.vn/talahacngokhong/ta-la-hac-ngo-khong.apk",
  qrcode_img_link: "/assets/mock/config/img-qrcode.svg",
  link_h5: "https://talahacngokhong.vplay.vn/play-game",
  link_header_homepage:
    "https://talahacngokhong.onelink.me/3Nrn/TaiMobileHomepage",
  link_banner: "/tin-tuc/su-kien-dua-top-dau-chien-xung-vuong#section-news-detail",
  "link_banner 2": "/tin-tuc/su-kien-ngay-le-doc-than#section-news-detail",
  "link_banner 3": "/tin-tuc/danh-muc/huong-dan-9#section-news-list",
  "link_banner 4": "/tin-tuc/danh-muc/tan-thu-10#section-news-list",
  "link_banner 5": "/tin-tuc/danh-muc/vip-8#section-news-list",
};

