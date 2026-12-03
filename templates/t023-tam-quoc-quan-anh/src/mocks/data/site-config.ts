import type { RawSiteConfig } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — cấu hình site.
 * Khớp `data` của GET /website-api/api/frontend/config?game_id=
 *
 * Đây là nguồn của mọi link động trên site (fanpage, nạp thẻ, tải game, QR,
 * video trailer...). Ảnh QR trỏ về file local để site không phụ thuộc CDN.
 */
export const MOCK_SITE_CONFIG: RawSiteConfig = {
  site_name: "Tam Quốc Quần Anh",
  site_logo_url: "/assets/images/common/logo-game.png",
  home_meta_title: "Tam Quốc Quần Anh",
  home_meta_desc:
    "Vua chúa chơi game cũng chỉ đến thế! Tam Quốc 1000 vé quay, sở hữu Quan Vũ Lữ Bố",
  home_meta_keywords:
    "3q,afk,siêu,năng,samkok,quoc,vng,omg,thần,ma,tân,truyền,kỳ,huyễn,tướng,mukbang,chiến,quan,anh,luc",
  share_title: "Tam Quốc Quần Anh  | Vua chúa chơi game cũng chỉ đến thế!",
  share_desc: "Chơi Landing Nhận Quà Tặng Giới Hạn! Tham Gia Ngay!!",
  share_thumb: "/assets/mock/posts/post-cover-01.jpg",
  ga_code: "",
  google_site_verification: "",
  fb_page_id: "https://www.facebook.com/",
  fb_page_link: "https://www.facebook.com/quananhphonghoaluc",
  fb_group_link: "https://www.facebook.com/groups/quananhphonghoaluc",
  page_event_url: "https://qaphl.vplay.vn/landing",
  page_support_url: "https://id.onlive.vn/ho-tro/",
  page_payment_url: "https://nap.onlive.vn",
  page_giftcode_url: "https://giftcode.onlive.vn/",
  intro_youtube_embed_link:
    "https://www.youtube.com/embed/HYkScOfjh-0?si=XjM2YPE3PMUMcZSQ",
  download_ios_link:
    "https://apps.apple.com/vn/app/qu%E1%BA%A7n-anh-phong-hoa-l%E1%BB%A5c-vplay/id6745806781",
  download_android_link:
    "https://play.google.com/store/apps/details?id=vn.vplay.qaphl1.t023a&hl=af&pli=1",
  download_apk_link:
    "https://download.vplay.vn/pmds/QuanAnhPhongHoaLuc24102025.apk",
  download_pc_link: "https://qaphl.onelink.me/cdVB/LANDINGVIP",
  qrcode_img_link: "/assets/mock/config/img-qrcode.png",
  custom_config: "",
  tiktok_page_link: "",
  landing_launch_url: "",
  youtube_link: "https://www.youtube.com/@QuanAnhPhongHoaLuc-Vplay",
  link_tiktok: "https://www.tiktok.com/@quananhphonghoaluc",
};
