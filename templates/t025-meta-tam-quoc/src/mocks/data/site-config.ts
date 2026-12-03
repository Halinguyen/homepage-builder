import type { RawSiteConfig } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — cấu hình site.
 * Khớp `data` của GET /website-api/api/frontend/config?game_id=
 *
 * Site này chỉ dùng: fb_page_link, fb_group_link, site_logo_url (icon app ở khối
 * tải game), home_meta_desc / home_meta_keywords (thẻ meta). Các link khác viết
 * cố định trong src/config/site.config.ts (STATIC_LINKS) như bản gốc.
 * Ảnh trỏ về file local để site không phụ thuộc CDN.
 */
export const MOCK_SITE_CONFIG: RawSiteConfig = {
  site_name: "Mê Ta Tam Quốc",
  site_logo_url: "/assets/images/common/icon-game.png",
  home_meta_title: "Mê Ta Tam Quốc | Chiến Tam Quốc Chuẩn MêTa",
  home_meta_desc: "Mê Ta Tam Quốc – Game chiến thuật thẻ bài chuẩn meta!",
  home_meta_keywords:
    "metatamquoc, me ta tam quoc, mê ta tam quốc, mêta tam quốc, game tam quốc, thẻ bài tam quốc",
  share_title: "Mê Ta Tam Quốc | Chiến Tam Quốc Chuẩn MêTa",
  share_desc: "Mê Ta Tam Quốc – Game chiến thuật thẻ bài chuẩn meta!",
  share_thumb: "Vplay",
  ga_code: "",
  google_site_verification: "",
  fb_page_id: "https://www.facebook.com/",
  fb_page_link: "https://www.facebook.com/metatamquoc",
  fb_group_link: "https://www.facebook.com/groups/853891207530989",
  page_event_url: "",
  page_support_url: "https://id.onlive.vn/ho-tro",
  page_payment_url: "https://nap.onlive.vn/",
  page_giftcode_url: "https://giftcode.onlive.vn/",
  intro_youtube_embed_link: "",
  download_ios_link: "https://mttq.vplay.vn/cZNN/landingios",
  download_android_link: "https://mttq.vplay.vn/cZNN/landingand",
  download_apk_link:
    "https://download-t025.vplay.vn/t025-metatamquoc/zgzz_aa1_1.0.0.54.apk",
  download_pc_link: "",
  qrcode_img_link: "/assets/images/layout/side-menu/img-qrcode.jpg",
  custom_config: "",
  tiktok_page_link: "",
  landing_launch_url: "",
  link_play_game: "",
};
