import type { RawSiteConfig } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — cấu hình site.
 * Khớp `data` của GET /website-api/api/frontend/config?game_id=
 *
 * Đây là nguồn của mọi link động trên site (fanpage, tải game, QR...) và của
 * ID video YouTube (video giới thiệu, video từng nhân vật).
 * Ảnh QR trỏ về file local để site không phụ thuộc CDN.
 */
export const MOCK_SITE_CONFIG: RawSiteConfig = {
  site_name: "Thời Không Chi Mộng | Nhập Vai Chấn Động - Thỏa Mộng Game Mơ",
  site_logo_url: "",
  home_meta_title: "Thời Không Chi Mộng | Nhập Vai Chấn Động - Thỏa Mộng Game Mơ",
  home_meta_desc: "Thời Không Chi Mộng | Nhập Vai Chấn Động - Thỏa Mộng Game Mơ",
  home_meta_keywords: "Thời Không Chi Mộng | Nhập Vai Chấn Động - Thỏa Mộng Game Mơ",
  share_title: "Thời Không Chi Mộng | Nhập Vai Chấn Động - Thỏa Mộng Game Mơ",
  share_desc: "Game nhập vai chấn động nhiều IP nhất 2025",
  share_thumb: "Vplay",
  ga_code: "",
  google_site_verification: "",
  fb_page_id: "",
  fb_page_link: "https://www.facebook.com/thoikhongchimong",
  fb_group_link: "https://www.facebook.com/groups/1174559027282657",
  page_event_url: "",
  page_support_url: "https://id.onlive.vn/ho-tro",
  page_payment_url: "https://nap.onlive.vn/",
  page_giftcode_url: "https://giftcode.vplay.vn/",
  intro_youtube_embed_link: "",
  download_ios_link: "https://tkcm.vplay.vn/7fg4/landing",
  download_android_link: "https://tkcm.vplay.vn/7fg4/landing",
  download_apk_link:
    "https://download-t022.playserver.vn/thoi-khong-chi-mong/thoi-khong-chi-mong.apk",
  download_pc_link:
    "https://download-t022.playserver.vn/thoi-khong-chi-mong/thoi-khong-chi-mong.apk",
  qrcode_img_link: "/assets/mock/config/img-qrcode.png",
  custom_config: "",
  // Video giới thiệu (nút play ở hero trang chủ)
  ID_VIDEO_YOUTUBE: "qVBSq1oWJMc",
  // Video của 9 nhân vật, đúng thứ tự trong src/content/characters.ts
  CHARACTER_VIDEO:
    "w5dwXTAnjfw,KLYnfXQIS_U,r-Qg8ROl_Ws,Lk6MV0L__z4,3DA4UEtDA50,-QA0Ei-6IMo,wZyoM90LAjc,SBcGpo1PX6c,GZ6tpQsvk2c",
};
