/**
 * MOCK DATA — danh sách bài viết (tin tức / sự kiện / hướng dẫn).
 *
 * Hình dạng mỗi phần tử khớp với item mà Hub API thật trả về ở
 *   GET /website-api/api/frontend/posts
 * (snake_case, chưa qua parser của SDK). Các trường `desc`, `image`, `category`
 * được bổ sung tự động trong `src/mocks/mock-db.ts`.
 *
 * Thay nội dung mảng này để đổi dữ liệu demo; KHÔNG cần sửa khi chuyển sang API thật.
 */
export interface MockPostSeed {
  id: number;
  category_id: number;
  title: string;
  slug: string;
  /** 1 = bài nổi bật, 0 = bài thường (theo CMS). */
  status: number;
  /** "HOT" => SDK đẩy bài lên đầu danh sách. */
  status_label: string;
  created_at: string;
  published_at: string;
}

/** Bài có thật trên site (giữ nguyên để route mẫu trong README luôn đúng). */
const HAND_WRITTEN_SEEDS: MockPostSeed[] = [
  { id: 1057, category_id: 71, title: 'Tạp kĩ giải trí', slug: 'tap-ki-giai-tri', status: 0, status_label: '', created_at: '2025-09-10T07:22:58.000000Z', published_at: '10/09/2025 - 14:22:58' },
  { id: 1055, category_id: 71, title: 'Hồng Nhan Trợ Chiến', slug: 'hong-nhan-tro-chien', status: 0, status_label: '', created_at: '2025-09-09T10:46:06.000000Z', published_at: '09/09/2025 - 17:46:06' },
  { id: 1054, category_id: 71, title: 'Thần Thú - Sơn Hải Kinh', slug: 'than-thu-son-hai-kinh', status: 0, status_label: '', created_at: '2025-09-09T10:34:08.000000Z', published_at: '09/09/2025 - 17:34:08' },
  { id: 1050, category_id: 71, title: 'Các Gói Cực Lời Trong Game', slug: 'cac-goi-cuc-loi-trong-game', status: 0, status_label: '', created_at: '2025-09-08T04:23:02.000000Z', published_at: '08/09/2025 - 11:23:02' },
  { id: 1049, category_id: 71, title: 'Tướng Mạnh Đầu Game', slug: 'tuong-manh-dau-game', status: 0, status_label: '', created_at: '2025-09-08T03:57:41.000000Z', published_at: '08/09/2025 - 10:57:41' },
  { id: 1048, category_id: 71, title: 'Hướng Dẫn Cày Cấp Nhanh', slug: 'huong-dan-cay-cap-nhanh', status: 0, status_label: '', created_at: '2025-09-08T03:20:57.000000Z', published_at: '08/09/2025 - 10:20:57' },
  { id: 1040, category_id: 71, title: 'Hướng dẫn cài đặt game trên PC', slug: 'huong-dan-cai-dat-game-tren-pc-1', status: 0, status_label: '', created_at: '2025-09-04T08:56:41.000000Z', published_at: '04/09/2025 - 15:56:41' },
  { id: 1039, category_id: 71, title: 'Hướng dẫn nạp thanh toán trực tiếp', slug: 'huong-dan-nap-thanh-toan-truc-tiep-4', status: 0, status_label: '', created_at: '2025-09-04T08:50:31.000000Z', published_at: '04/09/2025 - 15:50:31' },
  { id: 1038, category_id: 71, title: 'Hướng dẫn nạp game Quần Anh Phong Hoa Lục', slug: 'huong-dan-nap-game-quan-anh-phong-hoa-luc', status: 1, status_label: 'HOT', created_at: '2025-09-04T08:42:34.000000Z', published_at: '04/09/2025 - 15:42:34' },
  { id: 1010, category_id: 71, title: 'Hướng dẫn nhập code trong game', slug: 'huong-dan-nhap-code-trong-game-1', status: 0, status_label: '', created_at: '2025-08-20T09:18:38.000000Z', published_at: '20/08/2025 - 16:18:38' },
  { id: 1362, category_id: 69, title: 'RA MẮT BIG UPDATE LOẠN THẾ TRANH BÁ', slug: 'ra-mat-big-update-loan-the-tranh-ba', status: 0, status_label: '', created_at: '2026-03-16T07:50:42.000000Z', published_at: '16/03/2026 - 14:50:42' },
  { id: 1046, category_id: 69, title: 'Quần Anh Phong Hoa Lục - Game đấu tướng rảnh tay', slug: 'quan-anh-phong-hoa-luc---game-dau-tuong-ranh-tay', status: 0, status_label: '', created_at: '2025-09-04T09:43:16.000000Z', published_at: '04/09/2025 - 16:43:16' },
  { id: 1045, category_id: 69, title: 'Giới thiệu game Quần Anh Phong Hoa Lục của NPH VPlay', slug: 'gioi-thieu-game-quan-anh-phong-hoa-luc-cua-nph-vplay', status: 0, status_label: '', created_at: '2025-09-04T09:39:44.000000Z', published_at: '04/09/2025 - 16:39:44' },
  { id: 1044, category_id: 69, title: 'Game top 1 doanh thu 2024 tại Trung Quốc – có gì hot?', slug: 'game-top-1-doanh-thu-2024-tai-trung-quoc-–-co-gi-hot?', status: 2, status_label: 'NEW', created_at: '2025-09-04T09:36:21.000000Z', published_at: '04/09/2025 - 16:36:21' },
  { id: 1011, category_id: 69, title: 'Ra mắt sự kiện Đăng Ký Trước', slug: 'ra-mat-su-kien-dang-ky-truoc', status: 1, status_label: 'HOT', created_at: '2025-08-20T09:21:48.000000Z', published_at: '20/08/2025 - 16:21:48' },
  { id: 1710, category_id: 70, title: '🎂 [LANDING SINH NHẬT] THỔI NẾN NHẬN QUÀ', slug: 'thoi-nen-nhan-qua', status: 1, status_label: 'HOT', created_at: '2026-09-23T04:04:06.000000Z', published_at: '23/09/2026 - 11:04:06' },
  { id: 1556, category_id: 70, title: 'Gói Nạp Web Siêu HOT', slug: 'goi-nap-web-sieu-hot', status: 0, status_label: '', created_at: '2026-06-23T08:44:01.000000Z', published_at: '23/06/2026 - 15:44:01' },
  { id: 1420, category_id: 70, title: 'KHAI MỞ CỤM SERVER ĐẶC BIỆT - ĐUA TOP NHẬN IPHONE 17 PRO MAX', slug: 'khai-mo-cum-server-dac-biet---dua-top-nhan-iphone-17-pro-max', status: 1, status_label: 'HOT', created_at: '2026-04-10T11:06:12.000000Z', published_at: '10/04/2026 - 18:06:12' },
  { id: 1312, category_id: 70, title: 'LANDING TẾT RUNG CÂY HỨNG LỘC', slug: 'landing-tet-rung-cay-hung-loc', status: 0, status_label: '', created_at: '2026-02-14T08:11:26.000000Z', published_at: '14/02/2026 - 15:11:26' },
  { id: 1060, category_id: 70, title: 'ĐUA TOP LỰC CHIẾN – RINH NGAY CÂY VÀNG SJC', slug: 'dua-top-luc-chien-rinh-ngay-cay-vang-sjc', status: 0, status_label: '', created_at: '2025-09-15T09:35:46.000000Z', published_at: '15/09/2025 - 16:35:46' },
  { id: 1053, category_id: 70, title: 'Fan Cứng hứng quà - Tham gia tặng ngay vé quay', slug: 'fan-cung-hung-qua-tham-gia-tang-ngay-ve-quay', status: 0, status_label: '', created_at: '2025-09-09T10:31:33.000000Z', published_at: '09/09/2025 - 17:31:33' },
  { id: 1052, category_id: 70, title: 'Vote App 5 Sao - Nhận Ngay Code Xịn', slug: 'vote-app-5-sao-nhan-ngay-code-xin', status: 0, status_label: '', created_at: '2025-09-09T05:17:43.000000Z', published_at: '09/09/2025 - 12:17:43' },
  { id: 1043, category_id: 70, title: 'EVENT DUET ON THE MIC', slug: 'event-duet-on-the-mic', status: 0, status_label: '', created_at: '2025-09-04T09:33:17.000000Z', published_at: '04/09/2025 - 16:33:17' },
  { id: 1042, category_id: 70, title: 'Mời bạn vào GROUP - Tặng Figure Tam Quốc', slug: 'moi-ban-vao-group-tang-figure-tam-quoc', status: 1, status_label: 'HOT', created_at: '2025-09-04T09:19:32.000000Z', published_at: '04/09/2025 - 16:19:32' },
  { id: 1041, category_id: 70, title: 'Like Fanpage Quần Anh Phong Hoa Lục', slug: 'like-fanpage-quan-anh-phong-hoa-luc', status: 1, status_label: 'HOT', created_at: '2025-09-04T09:06:38.000000Z', published_at: '04/09/2025 - 16:06:38' },
];

/* ------------------------- Bài sinh tự động (tất định) ------------------------- */

/** Nhãn xoay vòng cho bài sinh ra: xen kẽ HOT / NEW / không nhãn. */
const GENERATED_LABELS = ["NEW", "", "HOT"] as const;
/** Nhãn -> `status` như CMS (HOT = 1, NEW = 2, thường = 0). */
const STATUS_OF_LABEL: Record<string, number> = { HOT: 1, NEW: 2, "": 0 };
/** Chuyên mục -> id bài sinh ra bắt đầu (giảm dần, thấp hơn mọi id viết tay). */
const GENERATED_ID_START = 1000;

/** Tiêu đề bài sinh thêm cho từng chuyên mục (gồm vài tiêu đề dài để thấy cắt dòng). */
const GENERATED_TITLES: Record<number, string[]> = {
  71: [
    "Hướng dẫn tạo nhân vật và chọn máy chủ",
    "Cách nhận Quan Vũ miễn phí cho tân thủ",
    "Thứ tự nâng cấp võ tướng hiệu quả nhất",
    "Hướng dẫn đổi tên và đổi server",
    "Mẹo qua ải nhanh cho người mới",
    "Cách xây đội hình cân bằng ngay từ 7 ngày đầu chơi Tam Quốc Quần Anh",
    "Hướng dẫn nhận quà đăng nhập hằng ngày",
    "Cẩm nang Hồng Nhan Trợ Chiến cho tân thủ",
    "Tổng hợp combo tướng cộng hưởng đáng chơi",
    "Hướng dẫn tham gia bang hội và nhận phúc lợi",
    "Hướng dẫn nhận và sử dụng giftcode tân thủ",
    "Cách tăng lực chiến nhanh mà không cần nạp tiền",
    "Những sai lầm tân thủ hay gặp trong tuần đầu tiên và cách tránh để không phí tài nguyên",
    "Hướng dẫn cài đặt game trên điện thoại iOS và Android",
  ],
  69: [
    "Tam Quốc Quần Anh cập nhật phiên bản mới: nhiều tướng SSR xuất hiện",
    "Cộng đồng game thủ Việt nói gì về Quần Anh Phong Hoa Lục",
    "Bảng xếp hạng tướng mạnh nhất tháng này",
    "Top 5 lý do nên chơi game đấu tướng rảnh tay",
    "Phỏng vấn nhà phát hành VPlay về định hướng game",
    "Tổng kết sự kiện tháng và công bố người thắng giải đặc biệt dành cho người chơi",
    "Ra mắt cụm máy chủ mới với nhiều ưu đãi",
    "Những điểm mới trong bản cập nhật Loạn Thế Tranh Bá",
    "Hé lộ tướng mới sắp ra mắt trong tháng tới",
    "Thông báo bảo trì định kỳ và đền bù cho người chơi",
    "Cuộc thi sáng tạo nội dung cùng Tam Quốc Quần Anh",
    "Điều chỉnh cân bằng tướng và trang bị đợt này",
    "Giải đấu liên server đầu tiên chính thức khởi tranh",
    "Quần Anh Phong Hoa Lục đạt mốc hàng triệu lượt tải trên các nền tảng",
    "Lịch sự kiện tuần này không thể bỏ lỡ",
    "Thông báo xử lý tài khoản vi phạm chính sách",
    "Nhật ký phát triển: hậu trường làm game đấu tướng",
    "Fan art Tam Quốc Quần Anh nổi bật của cộng đồng",
    "Tin vui: mở thêm kênh nạp thanh toán tiện lợi",
  ],
  70: [
    "SỰ KIỆN ĐĂNG NHẬP 7 NGÀY NHẬN QUÀ KHỦNG",
    "Nạp lần đầu tặng tướng SSR",
    "ĐUA TOP BANG HỘI CUỐI TUẦN – NHẬN THƯỞNG LỚN",
    "Minigame đoán tướng trúng vé quay",
    "Sự kiện tri ân người chơi cùng giftcode giới hạn",
    "LANDING TRUNG THU RƯỚC ĐÈN NHẬN QUÀ",
    "Săn boss thế giới mỗi tối nhận thưởng",
    "Mời bạn cùng chơi – cả hai cùng nhận quà",
    "SỰ KIỆN GIÁNG SINH – ĐỔI QUÀ TAM QUỐC RỘN RÀNG",
    "Chuỗi sự kiện mừng server mới: đua top lực chiến nhận thưởng siêu lớn dành riêng cho người chơi",
    "Chia sẻ khoảnh khắc ăn quà trên Fanpage",
    "Quay số may mắn mỗi ngày",
    "ĐUA TOP NẠP TÍCH LUỸ NHẬN THƯỞNG CỰC KHỦNG",
    "Sự kiện thu thập mảnh tướng đổi quà hiếm",
    "Thử thách vượt ải nhận vé quay",
  ],
};

function slugify(title: string): string {
  return title
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Chuẩn hoá thời điểm sang `created_at` (UTC) và `published_at` (giờ VN, UTC+7) như API thật. */
function toTimestamps(utcMs: number): Pick<MockPostSeed, "created_at" | "published_at"> {
  const utc = new Date(utcMs);
  const vn = new Date(utcMs + 7 * 3_600_000);
  const created = `${utc.getUTCFullYear()}-${pad(utc.getUTCMonth() + 1)}-${pad(utc.getUTCDate())}T${pad(utc.getUTCHours())}:${pad(utc.getUTCMinutes())}:${pad(utc.getUTCSeconds())}.000000Z`;
  const published = `${pad(vn.getUTCDate())}/${pad(vn.getUTCMonth() + 1)}/${vn.getUTCFullYear()} - ${pad(vn.getUTCHours())}:${pad(vn.getUTCMinutes())}:${pad(vn.getUTCSeconds())}`;
  return { created_at: created, published_at: published };
}

/** Bài sinh thêm của một chuyên mục, cũ hơn mọi bài viết tay (cách nhau 31 giờ). */
function buildGeneratedSeeds(
  categoryId: number,
  existing: MockPostSeed[],
  idStart: number,
): MockPostSeed[] {
  const titles = GENERATED_TITLES[categoryId] ?? [];
  const oldest = Math.min(...existing.map((seed) => Date.parse(seed.created_at)));
  return titles.map((title, index) => ({
    id: idStart - index,
    category_id: categoryId,
    title,
    slug: slugify(title),
    status: STATUS_OF_LABEL[GENERATED_LABELS[index % GENERATED_LABELS.length]],
    status_label: GENERATED_LABELS[index % GENERATED_LABELS.length],
    ...toTimestamps(oldest - (index + 1) * 31 * 3_600_000),
  }));
}

function buildAllSeeds(): MockPostSeed[] {
  const categoryIds = Object.keys(GENERATED_TITLES).map(Number);
  const generated = categoryIds.flatMap((categoryId, categoryIndex) =>
    buildGeneratedSeeds(
      categoryId,
      HAND_WRITTEN_SEEDS.filter((seed) => seed.category_id === categoryId),
      GENERATED_ID_START - categoryIndex * 100,
    ),
  );
  return [...HAND_WRITTEN_SEEDS, ...generated].sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
  );
}

/** Toàn bộ bài mock, mới nhất trước (viết tay + sinh thêm). */
export const MOCK_POST_SEEDS: MockPostSeed[] = buildAllSeeds();
