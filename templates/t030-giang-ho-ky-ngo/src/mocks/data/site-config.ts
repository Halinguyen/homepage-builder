import type { RawSiteConfig } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — cấu hình site.
 * Khớp `data` của GET /website-api/api/frontend/config?game_id=
 *
 * Đây là nguồn của mọi link động trên site (fanpage, nạp thẻ, tải game, QR...).
 * Ảnh QR trỏ về file local để site không phụ thuộc CDN.
 */
export const MOCK_SITE_CONFIG: RawSiteConfig = {
  site_name: "Giang Hồ Kỳ Ngộ",
  site_logo_url: "/assets/mock/config/site-logo.png",
  home_meta_title: "Giang Hồ Kỳ Ngộ",
  home_meta_desc: "Giang Hồ Kỳ Ngộ - Vplay",
  home_meta_keywords:
    "giang hồ kỳ ngộ,game võ lâm,game kiếm hiệp,game giang hồ,game hoạt hình,hoạt hình 3d,anime game",
  share_title: "Giang Hồ Kỳ Ngộ - Vplay",
  share_desc: "Giang Hồ Kỳ Ngộ - Game Hoạt Hình 3D Kiếm Hiệp",
  share_thumb: "Vplay",
  ga_code: "",
  google_site_verification: "",
  fb_page_id: "https://www.facebook.com/",
  fb_page_link: "https://www.facebook.com/gianghokyngo/",
  fb_group_link: "https://www.facebook.com/groups/gianghokyngo",
  page_event_url: "https://gianghokyngo.vplay.vn/landing",
  page_support_url: "https://id.onlive.vn/ho-tro",
  page_payment_url: "https://nap.onlive.vn/",
  page_giftcode_url: "https://giftcode.onlive.vn/",
  intro_youtube_embed_link: "",
  download_ios_link:
    "https://apps.apple.com/vn/app/giang-h%E1%BB%93-k%E1%BB%B3-ng%E1%BB%99-vplay/id6755097172",
  download_android_link:
    "https://play.google.com/store/apps/details?id=vn.vplay.batluongnhan.t030a",
  download_apk_link:
    "https://download-t030.playserver.vn/gianghokyngo/GiangHoKyNgo24042026.apk",
  download_pc_link: "",
  qrcode_img_link: "/assets/mock/config/img-qrcode.jpg",
  custom_config: "",
  tiktok_page_link: "https://www.tiktok.com/@gianghokyngo_vplay",
  landing_launch_url: "https://www.facebook.com/gianghokyngo/",
  link_play_game:
    "https://gianghokyngo.vplay.vn/play-game?utm_source=landingchinh&utm_medium=none&utm_campaign=organic",
};
