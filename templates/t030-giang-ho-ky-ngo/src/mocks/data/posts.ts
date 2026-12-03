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

/** Bài mẫu viết tay (giữ nguyên để các route mẫu trong README vẫn đúng). */
const BASE_POST_SEEDS: MockPostSeed[] = [
  { id: 1477, category_id: 93, title: 'Thông Báo OpenBeta', slug: 'thong-bao-openbeta', status: 1, status_label: 'HOT', created_at: '2026-05-06T07:32:05.000000Z', published_at: '06/05/2026 - 14:32:05' },
  { id: 1392, category_id: 93, title: 'Giftcode Giang Hồ Kỳ Ngộ mới nhất và cách sử dụng', slug: 'giftcode-giang-ho-ky-ngo-moi-nhat-va-cach-su-dung', status: 1, status_label: 'HOT', created_at: '2026-04-06T03:29:05.000000Z', published_at: '06/04/2026 - 10:29:05' },
  { id: 1377, category_id: 93, title: 'Hướng dẫn các gói nạp siêu hời', slug: 'huong-dan-cac-goi-nap-sieu-hoi', status: 0, status_label: '', created_at: '2026-03-31T09:18:01.000000Z', published_at: '31/03/2026 - 16:18:01' },
  { id: 1833, category_id: 94, title: 'Sự kiện Tàng Bảo Các', slug: 'su-kien-tang-bao-cac', status: 0, status_label: '', created_at: '2026-11-18T04:43:22.000000Z', published_at: '18/11/2026 - 11:43:22' },
  { id: 1815, category_id: 94, title: 'Phần thưởng, Quy Tắc và Cách thức nhận Code VIP tháng', slug: 'phan-thuong-quy-tac-va-cach-thuc-nhan-code-vip-thang', status: 0, status_label: '', created_at: '2026-11-10T04:11:57.000000Z', published_at: '10/11/2026 - 11:11:57' },
  { id: 1814, category_id: 94, title: 'Hiệp Khách Mới "Bí Động Lý Mậu Trinh"', slug: 'hiep-khach-moi-bi-dong-ly-mau-trinh', status: 0, status_label: '', created_at: '2026-11-10T04:00:39.000000Z', published_at: '10/11/2026 - 11:00:39' },
  { id: 1802, category_id: 94, title: 'Hồng Nhan Dạ Tuần Nhân', slug: 'hong-nhan-da-tuan-nhan', status: 0, status_label: '', created_at: '2026-11-04T08:12:28.000000Z', published_at: '04/11/2026 - 15:12:28' },
  { id: 1801, category_id: 94, title: 'Gói Quà Kỳ Ngộ Tháng 11', slug: 'goi-qua-kỳ-ngo-thang-11', status: 0, status_label: '', created_at: '2026-11-02T10:15:55.000000Z', published_at: '02/11/2026 - 17:15:55' },
  { id: 1793, category_id: 94, title: 'Thần Binh Tràng Hạt Tị Tà', slug: 'than-binh-trang-hat-ti-ta', status: 0, status_label: '', created_at: '2026-10-28T07:18:30.000000Z', published_at: '28/10/2026 - 14:18:30' },
  { id: 1788, category_id: 94, title: 'Huyễn Âm Đoạt Khôi', slug: 'huyen-am-doat-khoi-1-1', status: 0, status_label: '', created_at: '2026-10-22T10:57:17.000000Z', published_at: '22/10/2026 - 17:57:17' },
  { id: 1764, category_id: 94, title: 'Cổ Động Bí Tân', slug: 'co-dong-bi-tan', status: 0, status_label: '', created_at: '2026-10-12T08:18:39.000000Z', published_at: '12/10/2026 - 15:18:39' },
  { id: 1748, category_id: 94, title: 'Yên Nhiễm Khuynh Thành', slug: 'yen-nhiem-khuynh-thanh', status: 0, status_label: '', created_at: '2026-10-07T10:04:44.000000Z', published_at: '07/10/2026 - 17:04:44' },
  { id: 1734, category_id: 94, title: 'Thần Binh Khấp Huyết Lục', slug: 'than-binh-khap-huyet-luc', status: 0, status_label: '', created_at: '2026-09-30T04:54:52.000000Z', published_at: '30/09/2026 - 11:54:52' },
  { id: 1724, category_id: 94, title: 'Huyễn Âm Đoạt Khôi', slug: 'huyen-am-doat-khoi-2', status: 0, status_label: '', created_at: '2026-09-25T07:36:29.000000Z', published_at: '25/09/2026 - 14:36:29' },
  { id: 1709, category_id: 94, title: 'Đại Lễ Thu Vàng', slug: 'dai-le-thu-vang', status: 0, status_label: '', created_at: '2026-09-22T09:54:07.000000Z', published_at: '22/09/2026 - 16:54:07' },
  { id: 1693, category_id: 94, title: 'Bí Cảnh Cửu U', slug: 'bi-canh-cuu-u-2', status: 0, status_label: '', created_at: '2026-09-16T08:44:42.000000Z', published_at: '16/09/2026 - 15:44:42' },
  { id: 1684, category_id: 94, title: 'Cứ Tấn Định Dịch', slug: 'cu-tan-dinh-dich', status: 0, status_label: '', created_at: '2026-09-09T10:03:47.000000Z', published_at: '09/09/2026 - 17:03:47' },
  { id: 1681, category_id: 94, title: 'Gói Quà Kỳ Ngộ Tháng 9', slug: 'goi-qua-ky-ngo-thang-9', status: 0, status_label: '', created_at: '2026-09-07T02:47:23.000000Z', published_at: '07/09/2026 - 09:47:23' },
  { id: 1674, category_id: 94, title: 'Mạc Vũ Khuynh Thành', slug: 'mac-vu-khuynh-thanh', status: 0, status_label: '', created_at: '2026-09-02T06:15:54.000000Z', published_at: '02/09/2026 - 13:15:54' },
  { id: 1668, category_id: 94, title: 'Thần Binh Long Tuyền Kiếm', slug: 'than-binh-long-tuyen-kiem', status: 0, status_label: '', created_at: '2026-08-26T03:45:48.000000Z', published_at: '26/08/2026 - 10:45:48' },
  { id: 1658, category_id: 94, title: 'Quán Danh Server', slug: 'quan-danh-server', status: 1, status_label: 'HOT', created_at: '2026-08-17T09:03:04.000000Z', published_at: '17/08/2026 - 16:03:04' },
  { id: 1638, category_id: 94, title: 'Bí Cảnh Cửu U', slug: 'bi-canh-cuu-u-1', status: 0, status_label: '', created_at: '2026-08-13T03:35:04.000000Z', published_at: '13/08/2026 - 10:35:04' },
  { id: 1625, category_id: 94, title: 'Cửu U Diệt Tận', slug: 'cuu-u-diet-tan', status: 0, status_label: '', created_at: '2026-08-04T05:11:09.000000Z', published_at: '04/08/2026 - 12:11:09' },
  { id: 1487, category_id: 95, title: 'Ngày 7 chơi gì?', slug: 'ngay-7-choi-gi-1', status: 0, status_label: '', created_at: '2026-05-07T07:46:48.000000Z', published_at: '07/05/2026 - 14:46:48' },
  { id: 1481, category_id: 95, title: 'Ngày 6 chơi gì?', slug: 'ngay-6-choi-gi-1', status: 0, status_label: '', created_at: '2026-05-07T04:07:29.000000Z', published_at: '07/05/2026 - 11:07:29' },
  { id: 1480, category_id: 95, title: 'Ngày 5 chơi gì?', slug: 'ngay-5-choi-gi-1', status: 0, status_label: '', created_at: '2026-05-06T09:16:02.000000Z', published_at: '06/05/2026 - 16:16:02' },
  { id: 1478, category_id: 95, title: 'Ngày 4 chơi gì?', slug: 'ngay-4-choi-gi-1', status: 0, status_label: '', created_at: '2026-05-06T08:00:46.000000Z', published_at: '06/05/2026 - 15:00:46' },
  { id: 1472, category_id: 95, title: 'Ngày 3 chơi gì?', slug: 'ngay-3-choi-gi-1', status: 0, status_label: '', created_at: '2026-05-05T10:41:08.000000Z', published_at: '05/05/2026 - 17:41:08' },
  { id: 1471, category_id: 95, title: 'Tân Thủ cần biết', slug: 'tan-thu-can-biet-1', status: 1, status_label: 'HOT', created_at: '2026-05-05T10:02:11.000000Z', published_at: '05/05/2026 - 17:02:11' },
  { id: 1469, category_id: 95, title: 'Ngày 2 chơi gì?', slug: 'ngay-2-choi-gi-1', status: 0, status_label: '', created_at: '2026-05-04T02:48:41.000000Z', published_at: '04/05/2026 - 09:48:41' },
  { id: 1455, category_id: 95, title: 'Ngày đầu tiên trong Giang Hồ Kỳ Ngộ chơi gì giờ?', slug: 'ngay-dau-tien-trong-giang-ho-ky-ngo-choi-gi-gio', status: 0, status_label: '', created_at: '2026-04-22T07:51:33.000000Z', published_at: '22/04/2026 - 14:51:33' },
  { id: 1453, category_id: 95, title: 'Hướng dẫn nạp thanh toán trực tiếp', slug: 'huong-dan-nap-thanh-toan-truc-tiep-7', status: 0, status_label: '', created_at: '2026-04-21T08:53:21.000000Z', published_at: '21/04/2026 - 15:53:21' },
  { id: 1452, category_id: 95, title: 'Cách nạp game Giang Hồ Kỳ Ngộ', slug: 'cach-nap-game-giang-ho-ky-ngo', status: 1, status_label: 'HOT', created_at: '2026-04-21T08:46:46.000000Z', published_at: '21/04/2026 - 15:46:46' },
  { id: 1451, category_id: 95, title: 'Hướng dẫn thanh toán bằng ví VTCpay dành cho khách nước ngoài', slug: 'huong-dan-thanh-toan-bang-vi-vtcpay-danh-cho-khach-nuoc-ngoai-2', status: 0, status_label: '', created_at: '2026-04-21T08:36:11.000000Z', published_at: '21/04/2026 - 15:36:11' },
  { id: 1449, category_id: 95, title: 'Hướng dẫn nạp game bằng hình thức thanh toán Hello Clever', slug: 'huong-dan-nap-game-bang-hinh-thuc-thanh-toan-hello-clever-3', status: 0, status_label: '', created_at: '2026-04-21T08:14:53.000000Z', published_at: '21/04/2026 - 15:14:53' },
  { id: 1447, category_id: 95, title: '5 đội hình siêu mạnh phải thử trong Giang Hồ Kỳ Ngộ', slug: '5-doi-hinh-sieu-manh-phai-thu-trong-giang-ho-ky-ngo', status: 0, status_label: '', created_at: '2026-04-21T07:42:29.000000Z', published_at: '21/04/2026 - 14:42:29' },
  { id: 1446, category_id: 95, title: 'Hướng dẫn trang bị trong Giang Hồ Kỳ Ngộ', slug: 'huong-dan-trang-bi-trong-giang-ho-ky-ngo', status: 0, status_label: '', created_at: '2026-04-21T07:32:53.000000Z', published_at: '21/04/2026 - 14:32:53' },
  { id: 1399, category_id: 95, title: 'Hướng dẫn tạo shortcut cho H5', slug: 'huong-dan-tao-shortcut-cho-h5-1', status: 0, status_label: '', created_at: '2026-04-06T10:26:26.000000Z', published_at: '06/04/2026 - 17:26:26' },
  { id: 1398, category_id: 95, title: 'Hướng dẫn Ngọc Bội và Cẩm Nang', slug: 'huong-dan-ngoc-boi-va-cam-nang', status: 0, status_label: '', created_at: '2026-04-06T09:28:13.000000Z', published_at: '06/04/2026 - 16:28:13' },
  { id: 1397, category_id: 95, title: 'TOP 4 Hiệp Khách nên có trong Giang Hồ Kỳ Ngộ', slug: 'top-4-hiep-khach-nen-co-trong-giang-ho-ky-ngo', status: 0, status_label: '', created_at: '2026-04-06T07:30:54.000000Z', published_at: '06/04/2026 - 14:30:54' },
  { id: 1395, category_id: 95, title: 'Hướng dẫn lấy thông tin nhân vật', slug: 'huong-dan-lay-thong-tin-nhan-vat-2', status: 0, status_label: '', created_at: '2026-04-06T06:59:30.000000Z', published_at: '06/04/2026 - 13:59:30' },
  { id: 1394, category_id: 95, title: 'Hướng dẫn cài game trên máy tính', slug: 'huong-dan-cai-game-tren-may-tinh-3', status: 0, status_label: '', created_at: '2026-04-06T04:53:45.000000Z', published_at: '06/04/2026 - 11:53:45' },
  { id: 1388, category_id: 95, title: 'Hướng dẫn chuyển đổi tài khoản thành tài khoản VPlay', slug: 'huong-dan-chuyen-doi-tai-khoan-thanh-tai-khoan-vplay-1', status: 0, status_label: '', created_at: '2026-04-03T09:57:20.000000Z', published_at: '03/04/2026 - 16:57:20' },
];

/* ------------------------- Bài sinh tự động (tất định) ------------------------- */

/** Mỗi chuyên mục có tối thiểu chừng này bài (đủ để thấy cuộn trong khung tin). */
const POSTS_PER_CATEGORY = 30;
/** Cứ mỗi N bài thì một bài có tiêu đề rất dài (để thấy cắt/xuống dòng). */
const LONG_TITLE_EVERY = 5;
const LONG_TITLE_SUFFIX =
  " — chi tiết toàn bộ phần thưởng, thời gian diễn ra và những lưu ý quan trọng dành cho Thiếu Hiệp";
const GAP_DAYS = 2;
const VN_OFFSET_HOURS = 7;
const MS_PER_HOUR = 3600 * 1000;
const MS_PER_DAY = 24 * MS_PER_HOUR;

const TITLE_POOLS: Record<number, { heads: string[]; tails: string[] }> = {
  93: {
    heads: ["Thông báo bảo trì", "Cập nhật phiên bản", "Công bố máy chủ mới", "Tổng kết tuần", "Thông báo khoá tài khoản vi phạm", "Điều chỉnh cân bằng Hiệp Khách"],
    tails: ["Giang Hồ Kỳ Ngộ", "đợt tháng 3", "đợt tháng 4", "đợt tháng 5", "ngày cuối tuần"],
  },
  94: {
    heads: ["Sự kiện Đua Top Lực Chiến", "Đại Lễ Mừng Xuân", "Hoạt động Tìm Kho Báu", "Sự kiện Nạp Lần Đầu", "Phúc Lợi Đăng Nhập", "Hiệp Khách Mới", "Thần Binh Giáng Thế", "Giải Đấu Bang Hội"],
    tails: ["mùa Hạ", "mùa Thu", "tuần lễ vàng", "dành cho tân thủ", "khai mở máy chủ mới"],
  },
  95: {
    heads: ["Hướng dẫn cách chơi", "Mẹo lên cấp nhanh", "Cách nhận Giftcode", "Hướng dẫn đổi tên nhân vật", "Bí quyết xây đội hình", "Hướng dẫn làm nhiệm vụ bang hội", "Cách nâng cấp trang bị", "Kinh nghiệm đánh Bí Cảnh"],
    tails: ["cho người mới", "chi tiết từ A đến Z", "tiết kiệm tài nguyên", "phiên bản mới nhất", "không cần nạp"],
  },
};

const STATUS_CYCLE: Array<[number, string]> = [[1, "HOT"], [0, ""], [0, "NEW"], [0, ""]];

/** Bỏ dấu tiếng Việt, đổi thành slug ASCII. */
function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const pad2 = (value: number): string => String(value).padStart(2, "0");

/** "dd/MM/yyyy - HH:mm:ss" theo giờ Việt Nam (đúng dạng API thật). */
function formatPublishedAt(utcMs: number): string {
  const d = new Date(utcMs + VN_OFFSET_HOURS * MS_PER_HOUR);
  const date = `${pad2(d.getUTCDate())}/${pad2(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
  return `${date} - ${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}:${pad2(d.getUTCSeconds())}`;
}

/** Sinh các bài cũ hơn bài cũ nhất của chuyên mục, ngày giảm dần. */
function generateCategoryPosts(categoryId: number): MockPostSeed[] {
  const existing = BASE_POST_SEEDS.filter((seed) => seed.category_id === categoryId);
  const pool = TITLE_POOLS[categoryId];
  const oldestMs = Math.min(...existing.map((seed) => Date.parse(seed.created_at)));
  const count = Math.max(0, POSTS_PER_CATEGORY - existing.length);

  return Array.from({ length: count }, (_, index) => {
    const number = index + 1;
    const head = pool.heads[index % pool.heads.length];
    const tail = pool.tails[Math.floor(index / pool.heads.length) % pool.tails.length];
    const isLong = number % LONG_TITLE_EVERY === 0;
    const title = `${head} ${tail} số ${number}${isLong ? LONG_TITLE_SUFFIX : ""}`;
    const [status, statusLabel] = STATUS_CYCLE[index % STATUS_CYCLE.length];
    const createdMs = oldestMs - number * GAP_DAYS * MS_PER_DAY + ((index * 37) % 9) * MS_PER_HOUR;
    return {
      id: 2000 + (categoryId - 93) * 100 + number,
      category_id: categoryId,
      title,
      slug: `${slugify(title)}-${categoryId}-${number}`,
      status,
      status_label: statusLabel,
      created_at: new Date(createdMs).toISOString().replace(".000Z", ".000000Z"),
      published_at: formatPublishedAt(createdMs),
    };
  });
}

export const MOCK_POST_SEEDS: MockPostSeed[] = [
  ...BASE_POST_SEEDS,
  ...[93, 94, 95].flatMap(generateCategoryPosts),
];
