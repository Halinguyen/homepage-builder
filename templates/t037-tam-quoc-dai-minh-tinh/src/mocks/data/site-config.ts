import type { RawSiteConfig } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — cấu hình site.
 * Khớp `data` của GET /website-api/api/frontend/config?game_id=&language_name=
 *
 * Đây là nguồn của mọi link động trên site (fanpage, nạp, tải game...) và logo.
 * Ảnh trỏ về file local để site không phụ thuộc CDN.
 */
export const MOCK_SITE_CONFIG: RawSiteConfig = {
  site_name: "Tam Quốc Đại Minh Tinh",
  site_logo_url: "/assets/mock/config/site-logo.png",
  home_meta_title: "Tam Quốc Đại Minh Tinh",
  home_meta_desc:
    "Ngàn lượt chiêu mộ - Minh tinh về đội | Game thẻ tướng chiến thuật top 1 2026",
  home_meta_keywords: "3q,afk,daiminhtinh,thần,tướng,tamquoc,chiến,minh tinh",
  share_title: "Tam Quốc Đại Minh Tinh | Ngàn lượt chiêu mộ - Minh tinh về đội!",
  share_desc: "Chơi Landing Nhận Ngàn Vé Quay Miễn Phí! Ưu Đãi Giới Hạn Chơi Ngay!",
  share_thumb: "Vplay",
  ga_code: "",
  google_site_verification: "",
  fb_page_id: "https://www.facebook.com/",
  fb_page_link: "https://facebook.com/tamquocdaiminhtinhvplay",
  fb_group_link: "https://www.facebook.com/groups/tamquocdaiminhtinhvplay",
  page_event_url: "https://tamquocdaiminhtinh.vplay.vn/landing",
  page_support_url: "https://id.onlive.vn/ho-tro/",
  page_payment_url: "https://nap.onlive.vn",
  page_giftcode_url: "https://giftcode.onlive.vn/",
  intro_youtube_embed_link: "https://www.youtube.com/watch?v=f8JexEWkVqI",
  download_ios_link:
    "https://apps.apple.com/vn/app/tam-qu%E1%BB%91c-%C4%91%E1%BA%A1i-minh-tinh-vplay/id6778337714",
  download_android_link:
    "https://play.google.com/store/apps/details?id=vn.vplay.tqpt.t037a&hl=vi",
  download_apk_link: "https://download.vplay.vn/tamquocdaiminhtinh/tqdmt.apk",
  download_pc_link: "https://tqdaiminhtinh.vplay.vn/m3o9/LANDINGVIP",
  qrcode_img_link: "/assets/images/layout/side-menu/img-qrcode.webp",
  custom_config: "https://tamquocdaiminhtinh.vplay.vn/servermoi",
  link_loan_tin: "https://www.facebook.com/share/p/18tJvY7wFc/",
  link_vote_app: "https://tamquocdaiminhtinh.onelink.me/m3o9/landing",
  link_choingay: "https://tamquocdaiminhtinh.onelink.me/m3o9/landing",
  link_homepage: "https://tamquocdaiminhtinh.vplay.vn/",
  tiktok_link: "https://www.tiktok.com/@tqdmt1.vplay",
  link_signup: "https://tamquocdaiminhtinh.onelink.me/m3o9/dangkysomlanding",
};
