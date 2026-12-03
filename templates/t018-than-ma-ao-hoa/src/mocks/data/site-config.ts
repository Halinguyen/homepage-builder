import type { RawSiteConfig } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — cấu hình site.
 * Khớp `data` của GET /website-api/api/frontend/config?game_id=
 *
 * Đây là nguồn của mọi link động trên site (fanpage, nạp thẻ, tải game, QR...).
 * Ảnh QR và icon game trỏ về file local để site không phụ thuộc CDN.
 */
export const MOCK_SITE_CONFIG: RawSiteConfig = {
  site_name: "Thần Ma Ảo Hóa - Homepage",
  home_meta_title: "Thần Ma Ảo Hóa - Tự Do Định Đoạt Cách Chơi",
  home_meta_desc:
    "Game siêu phẩm 2024 - Trải nghiệm thế giới mở, thỏa thích bay lượn ngao du, tự do kinh doanh mua bán, xây nhà kết hôn sinh con, vào game nhận ngay 1 TỶ KIM CƯƠNG",
  home_meta_keywords:
    "than ma loan vu, tu do dinh doat cach choi, sieu pham 2024, than ma loan vu vplay, hoa than nhap ma, mmorpg, nhap vai, tien hiep, tu tien",
  share_title: "Thần Ma Loạn Vũ - Hóa Thần Nhập Ma Do Ta Định Đoạt",
  share_desc:
    "Game siêu phẩm 2024 - Trải nghiệm thế giới mở, thỏa thích bay lượn ngao du, tự do kinh doanh mua bán, xây nhà kết hôn sinh con, vào game nhận ngay 1 TỶ KIM CƯƠNG",
  share_thumb:
    "https://static-cmshub.vtvlive.vn/23/web/872c8ddacec14a9bab999263f8bb9850-thumb-T018.png",
  fb_page_link: "https://www.facebook.com/thanmaaohoa.vplay",
  fb_group_link: "https://www.facebook.com/groups/thanmaloanvu.vplay",
  page_event_url: "https://giftcode.vplay.vn/",
  page_support_url: "https://id.onlive.vn/ho-tro",
  page_payment_url: "https://nap.onlive.vn/",
  page_giftcode_url: "https://giftcode.vplay.vn/",
  download_ios_link:
    "https://apps.apple.com/us/app/th%E1%BA%A7n-ma-lo%E1%BA%A1n-v%C5%A9/id6502153297",
  download_android_link:
    "https://play.google.com/store/apps/details?id=vn.vplhn.game.thanma.a2",
  download_apk_link:
    "https://download.vplay.vn/thanmaaohoa/ThầnMaLoạnVũ13122024.apk",
  download_pc_link: "*",
  qrcode_img_link: "/assets/mock/config/img-qrcode.png",
  site_logo_url: "/assets/mock/config/icon-app.png",
  ga_code: "",
  google_site_verification: "",
  fb_page_id: "",
  intro_youtube_embed_link: "",
  custom_config: "",
  link_choingay: "",
  link_signup: "",
  link_loan_tin: "",
  link_vote_app: "",
  link_homepage: "",
  tiktok_link: "https://www.tiktok.com/@thanmaaohoavplay",
  youtube_link: "https://www.youtube.com/@thanmaaohoa",
  link_online_mobile: "https://thanmaloanvu.onelink.me/XLq4/DownloadHomeMobile",
};
