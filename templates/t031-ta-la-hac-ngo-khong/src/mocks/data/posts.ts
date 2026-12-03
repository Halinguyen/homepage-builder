/**
 * MOCK DATA — danh sách bài viết của các chuyên mục.
 *
 * Hình dạng mỗi phần tử khớp với item mà Hub API thật trả về ở
 *   GET /website-api/api/frontend/posts
 * (snake_case, chưa qua parser của SDK). Các trường `desc`, `image`, `category`
 * được bổ sung tự động trong `src/mocks/mock-db.ts`.
 * Thứ tự trong mảng = thứ tự API trả về (site hiển thị đúng thứ tự này).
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
  status_label: string;
  created_at: string;
  /** Chuỗi ngày API đã định dạng sẵn; site in ra nguyên văn. */
  published_at: string;
}

/** Bài mẫu viết tay (giữ nguyên để các route mẫu trong README vẫn đúng). */
const BASE_POST_SEEDS: MockPostSeed[] = [
  { id: 1827, category_id: 102, title: 'Sự Kiện Đua Top Đấu Chiến Xưng Vương', slug: 'su-kien-dua-top-dau-chien-xung-vuong', status: 0, status_label: '', created_at: '2026-11-16T02:58:32.000000Z', published_at: '16/11/2026 - 09:58:32' },
  { id: 1816, category_id: 102, title: 'Sự Kiện Ngày Lễ Độc Thân', slug: 'su-kien-ngay-le-doc-than', status: 0, status_label: '', created_at: '2026-11-10T11:22:50.000000Z', published_at: '10/11/2026 - 18:22:50' },
  { id: 1811, category_id: 102, title: 'Sự Kiện Tích Lũy Nạp OnG ngày 9.11 ~ 11.11', slug: 'su-kien-tich-luy-nap-ong-ngay-911-1111', status: 0, status_label: '', created_at: '2026-11-08T07:43:29.000000Z', published_at: '08/11/2026 - 14:43:29' },
  { id: 1797, category_id: 102, title: 'SỰ KIỆN NGÀY LỄ HALLOWEEN', slug: 'su-kien-ngay-le-halloween', status: 0, status_label: '', created_at: '2026-10-30T02:06:19.000000Z', published_at: '30/10/2026 - 09:06:19' },
  { id: 1783, category_id: 102, title: '【SỰ KIỆN】ƯU ĐÃI KHỦNG NẠP GAME TA LÀ HẮC NGỘ KHÔNG QUA MOMO', slug: 'su-kienuu-dai-khung-nap-game-ta-la-hac-ngo-khong-qua-momo', status: 1, status_label: 'HOT', created_at: '2026-10-20T10:00:29.000000Z', published_at: '20/10/2026 - 17:00:29' },
  { id: 1763, category_id: 102, title: 'Ta Là Hắc Ngộ Không-Vplay Chính Thức Ra Mắt', slug: 'ta-la-hac-ngo-khong-vplay-chinh-thuc-ra-mat', status: 0, status_label: '', created_at: '2026-10-12T03:33:03.000000Z', published_at: '12/10/2026 - 10:33:03' },
  { id: 1762, category_id: 102, title: 'Sự Kiện Đua Top - Đại Thánh Tranh Bá', slug: 'su-kien-dua-top-dai-thanh-tranh-ba', status: 0, status_label: '', created_at: '2026-10-12T03:31:01.000000Z', published_at: '12/10/2026 - 10:31:01' },
  { id: 1732, category_id: 102, title: 'Sự Kiện Siêu Khuyến Mãi Thần Thạch', slug: 'su-kien-sieu-khuyen-mai-than-thach', status: 0, status_label: '', created_at: '2026-09-29T04:00:56.000000Z', published_at: '29/09/2026 - 11:00:56' },
  { id: 1719, category_id: 102, title: 'Tổng Hợp Các Sự Kiện Ra Mắt Máy Chủ Mới Ngày 7', slug: 'tong-hop-cac-su-kien-ra-mat-may-chu-moi-ngay-7-2', status: 0, status_label: '', created_at: '2026-09-23T09:49:25.000000Z', published_at: '23/09/2026 - 16:49:25' },
  { id: 1718, category_id: 102, title: 'Tổng Hợp Các Sự Kiện Ra Mắt Máy Chủ Mới Ngày 6', slug: 'tong-hop-cac-su-kien-ra-mat-may-chu-moi-ngay-6-2', status: 0, status_label: '', created_at: '2026-09-23T09:48:56.000000Z', published_at: '23/09/2026 - 16:48:56' },
  { id: 1717, category_id: 102, title: 'Tổng Hợp Các Sự Kiện Ra Mắt Máy Chủ Mới Ngày 5', slug: 'tong-hop-cac-su-kien-ra-mat-may-chu-moi-ngay-5-3', status: 0, status_label: '', created_at: '2026-09-23T09:48:11.000000Z', published_at: '23/09/2026 - 16:48:11' },
  { id: 1716, category_id: 102, title: 'Tổng Hợp Các Sự Kiện Ra Mắt Máy Chủ Mới Ngày 4', slug: 'tong-hop-cac-su-kien-ra-mat-may-chu-moi-ngay-4-3', status: 0, status_label: '', created_at: '2026-09-23T09:47:37.000000Z', published_at: '23/09/2026 - 16:47:37' },
  { id: 1715, category_id: 102, title: 'Tổng Hợp Các Sự Kiện Ra Mắt Máy Chủ Mới Ngày 3', slug: 'tong-hop-cac-su-kien-ra-mat-may-chu-moi-ngay-3-3', status: 0, status_label: '', created_at: '2026-09-23T09:46:52.000000Z', published_at: '23/09/2026 - 16:46:52' },
  { id: 1714, category_id: 102, title: 'Tổng Hợp Các Sự Kiện Ra Mắt Máy Chủ Mới Ngày 2', slug: 'tong-hop-cac-su-kien-ra-mat-may-chu-moi-ngay-2-3', status: 0, status_label: '', created_at: '2026-09-23T09:45:46.000000Z', published_at: '23/09/2026 - 16:45:46' },
  { id: 1713, category_id: 102, title: 'Tổng Hợp Các Sự Kiện Ra Mắt Máy Chủ Mới Ngày 1', slug: 'tong-hop-cac-su-kien-ra-mat-may-chu-moi-ngay-1-3', status: 0, status_label: '', created_at: '2026-09-23T08:49:42.000000Z', published_at: '23/09/2026 - 15:49:42' },
  { id: 1799, category_id: 103, title: 'HƯỚNG DẪN SỰ KIỆN VÒNG QUAY VÀNG', slug: 'huong-dan-su-kien-vong-quay-vang', status: 0, status_label: '', created_at: '2026-11-02T03:11:17.000000Z', published_at: '02/11/2026 - 10:11:17' },
  { id: 1761, category_id: 103, title: 'Hướng Dẫn Nạp Game Bằng Hình Thức Thanh Toán XSOLA (Dành Cho Thiên Mệnh Nhân Ở Nước Ngoài)', slug: 'huong-dan-nap-game-bang-hinh-thuc-thanh-toan-xsola-(danh-cho-thien-menh-nhan-o-nuoc-ngoai)', status: 0, status_label: '', created_at: '2026-10-12T03:28:24.000000Z', published_at: '12/10/2026 - 10:28:24' },
  { id: 1760, category_id: 103, title: 'Hướng Dẫn Nạp Game Bằng Hình Thức Thanh Toán HELLO CLEVER (Dành Cho Thiên Mệnh Nhân Ở Nước Ngoài)', slug: 'huong-dan-nap-game-bang-hinh-thuc-thanh-toan-hello-clever-(danh-cho-thien-menh-nhan-o-nuoc-ngoai)', status: 0, status_label: '', created_at: '2026-10-12T03:27:55.000000Z', published_at: '12/10/2026 - 10:27:55' },
  { id: 1759, category_id: 103, title: 'Hướng Dẫn Nạp Game Bằng Hình Thức Thanh Toán VTCPAY (Dành Cho Thiên Mệnh Nhân Ở Nước Ngoài)', slug: 'huong-dan-nap-game-bang-hinh-thuc-thanh-toan-vtcpay-(danh-cho-thien-menh-nhan-o-nuoc-ngoai)', status: 0, status_label: '', created_at: '2026-10-12T03:27:10.000000Z', published_at: '12/10/2026 - 10:27:10' },
  { id: 1758, category_id: 103, title: 'Hướng Dẫn Nạp Thần Thạch Trên Trang Nạp', slug: 'huong-dan-nap-than-thach-tren-trang-nap-1', status: 0, status_label: '', created_at: '2026-10-12T03:25:06.000000Z', published_at: '12/10/2026 - 10:25:06' },
  { id: 1757, category_id: 103, title: 'Hướng Dẫn Tạo Shortcut Cho H5', slug: 'huong-dan-tao-shortcut-cho-h5-2', status: 0, status_label: '', created_at: '2026-10-09T10:05:52.000000Z', published_at: '09/10/2026 - 17:05:52' },
  { id: 1754, category_id: 103, title: 'Hướng dẫn cài đặt Ta Là Hắc Ngộ Không thông qua Google Play Game', slug: 'huong-dan-cai-dat-ta-la-hac-ngo-khong-thong-qua-google-play-game', status: 0, status_label: '', created_at: '2026-10-09T07:01:05.000000Z', published_at: '09/10/2026 - 14:01:05' },
  { id: 1689, category_id: 103, title: 'Thông Báo Cập Nhật Thông Tin Theo Nghị Định 147', slug: 'thong-bao-cap-nhat-thong-tin-theo-nghi-dinh-147-6', status: 0, status_label: '', created_at: '2026-09-15T08:29:40.000000Z', published_at: '15/09/2026 - 15:29:40' },
  { id: 1651, category_id: 103, title: 'Tổng Hợp Các Gói Ưu Đãi Đáng Để Đầu Tư', slug: 'tong-hop-cac-goi-uu-dai-dang-de-dau-tu-2', status: 0, status_label: '', created_at: '2026-08-14T11:33:05.000000Z', published_at: '14/08/2026 - 18:33:05' },
  { id: 1650, category_id: 103, title: 'Hướng Dẫn Cách Tăng Nhanh Cấp Độ', slug: 'huong-dan-cach-tang-nhanh-cap-do-2', status: 0, status_label: '', created_at: '2026-08-14T11:29:39.000000Z', published_at: '14/08/2026 - 18:29:39' },
  { id: 1646, category_id: 103, title: 'Hướng Dẫn Nhận Kim Cương', slug: 'huong-dan-nhan-kim-cuong-1', status: 0, status_label: '', created_at: '2026-08-13T08:24:33.000000Z', published_at: '13/08/2026 - 15:24:33' },
  { id: 1645, category_id: 103, title: 'Hướng Dẫn Nhập Code', slug: 'huong-dan-nhap-code-4', status: 0, status_label: '', created_at: '2026-08-13T08:21:08.000000Z', published_at: '13/08/2026 - 15:21:08' },
  { id: 1644, category_id: 103, title: 'Hướng Dẫn Cách Tăng VIP', slug: 'huong-dan-cach-tang-vip-3', status: 0, status_label: '', created_at: '2026-08-13T08:17:33.000000Z', published_at: '13/08/2026 - 15:17:33' },
  { id: 1643, category_id: 103, title: 'Hướng Dẫn Tải Game', slug: 'huong-dan-tai-game-8', status: 0, status_label: '', created_at: '2026-08-13T08:10:55.000000Z', published_at: '13/08/2026 - 15:10:55' },
  { id: 1642, category_id: 103, title: 'Hướng Dẫn Đổi Thần Thạch sang Vàng', slug: 'huong-dan-doi-than-thach-sang-vang', status: 0, status_label: '', created_at: '2026-08-13T08:07:51.000000Z', published_at: '13/08/2026 - 15:07:51' },
  { id: 1641, category_id: 103, title: 'Quy Định Sử Dụng Tài Khoản', slug: 'quy-dinh-su-dung-tai-khoan-4', status: 0, status_label: '', created_at: '2026-08-13T08:00:03.000000Z', published_at: '13/08/2026 - 15:00:03' },
  { id: 1640, category_id: 103, title: 'Hướng Dẫn Chuyển Đổi Tài Khoản Sang VplayID', slug: 'huong-dan-chuyen-doi-tai-khoan-sang-vplayid-2', status: 0, status_label: '', created_at: '2026-08-13T07:51:39.000000Z', published_at: '13/08/2026 - 14:51:39' },
  { id: 1795, category_id: 104, title: 'Tổng Hợp Các Gói Nạp Dành Cho Tân Thủ', slug: 'tong-hop-cac-goi-nap-danh-cho-tan-thu', status: 0, status_label: '', created_at: '2026-10-29T05:06:18.000000Z', published_at: '29/10/2026 - 12:06:18' },
  { id: 1722, category_id: 104, title: 'Bí Kíp Tân Thủ Ngày 3', slug: 'bi-kip-tan-thu-ngay-3', status: 0, status_label: '', created_at: '2026-09-23T09:51:48.000000Z', published_at: '23/09/2026 - 16:51:48' },
  { id: 1721, category_id: 104, title: 'Bí Kíp Tân Thủ Ngày 2', slug: 'bi-kip-tan-thu-ngay-2', status: 0, status_label: '', created_at: '2026-09-23T09:50:41.000000Z', published_at: '23/09/2026 - 16:50:41' },
  { id: 1720, category_id: 104, title: 'Bí Kíp Tân Thủ Ngày 1', slug: 'bi-kip-tan-thu-ngay-1', status: 0, status_label: '', created_at: '2026-09-23T09:50:01.000000Z', published_at: '23/09/2026 - 16:50:01' },
  { id: 1707, category_id: 104, title: 'Hệ Thống Yêu Giám', slug: 'he-thong-yeu-giam', status: 0, status_label: '', created_at: '2026-09-22T07:11:59.000000Z', published_at: '22/09/2026 - 14:11:59' },
  { id: 1706, category_id: 104, title: 'Hệ Thống Giám Bảo', slug: 'he-thong-giam-bao', status: 0, status_label: '', created_at: '2026-09-22T06:59:15.000000Z', published_at: '22/09/2026 - 13:59:15' },
  { id: 1705, category_id: 104, title: 'Hệ Thống Kinh Thư', slug: 'he-thong-kinh-thu', status: 0, status_label: '', created_at: '2026-09-22T06:36:33.000000Z', published_at: '22/09/2026 - 13:36:33' },
  { id: 1704, category_id: 104, title: 'Hệ Thống Đạo Lữ', slug: 'he-thong-dao-lu', status: 0, status_label: '', created_at: '2026-09-22T03:04:56.000000Z', published_at: '22/09/2026 - 10:04:56' },
  { id: 1703, category_id: 104, title: 'Hệ Thống Luyện Khí', slug: 'he-thong-luyen-khi', status: 0, status_label: '', created_at: '2026-09-22T02:35:53.000000Z', published_at: '22/09/2026 - 09:35:53' },
  { id: 1702, category_id: 104, title: 'Hệ Thống Thần Quân', slug: 'he-thong-than-quan', status: 0, status_label: '', created_at: '2026-09-21T13:40:50.000000Z', published_at: '21/09/2026 - 20:40:50' },
  { id: 1655, category_id: 104, title: 'Hệ Thống Chuyển Chức', slug: 'he-thong-chuyen-chuc-1', status: 0, status_label: '', created_at: '2026-08-17T04:41:27.000000Z', published_at: '17/08/2026 - 11:41:27' },
  { id: 1654, category_id: 104, title: 'Bí Kíp Thiên Mệnh Khởi Đầu', slug: 'bi-kip-thien-menh-khoi-dau', status: 0, status_label: '', created_at: '2026-08-17T03:19:34.000000Z', published_at: '17/08/2026 - 10:19:34' },
  { id: 1653, category_id: 105, title: 'Hệ Thống Điểm VIP Trong Game', slug: 'he-thong-diem-vip-trong-game-3', status: 0, status_label: '', created_at: '2026-08-14T11:52:11.000000Z', published_at: '14/08/2026 - 18:52:11' },
  { id: 1652, category_id: 105, title: 'Chương Trình Tri Ân CSKH VIP Ta Là Hắc Ngộ Không', slug: 'chuong-trinh-tri-an-cskh-vip-ta-la-hac-ngo-khong', status: 0, status_label: '', created_at: '2026-08-14T11:47:24.000000Z', published_at: '14/08/2026 - 18:47:24' },
];

/* ------------------------- Bài sinh tự động (tất định) ------------------------- */

/** Mỗi chuyên mục có tối thiểu chừng này bài (đủ để thấy cuộn trong khung tin). */
const POSTS_PER_CATEGORY = 30;
/** Cứ mỗi N bài thì một bài có tiêu đề rất dài (để thấy cắt/xuống dòng). */
const LONG_TITLE_EVERY = 5;
const LONG_TITLE_SUFFIX =
  " — chi tiết toàn bộ phần thưởng, thời gian diễn ra và những lưu ý quan trọng dành cho Thiên Mệnh Nhân";
const GAP_DAYS = 2;
const VN_OFFSET_HOURS = 7;
const MS_PER_HOUR = 3600 * 1000;
const MS_PER_DAY = 24 * MS_PER_HOUR;

const TITLE_POOLS: Record<number, { heads: string[]; tails: string[] }> = {
  102: {
    heads: ["Sự Kiện Đua Top Đại Thánh", "Tổng Hợp Sự Kiện Máy Chủ Mới", "Sự Kiện Tích Lũy Nạp Thần Thạch", "Thông Báo Bảo Trì Định Kỳ", "Sự Kiện Lễ Hội Hoa Quả Sơn", "Phúc Lợi Đăng Nhập Mỗi Ngày", "Sự Kiện Siêu Khuyến Mãi", "Cập Nhật Phiên Bản Mới"],
    tails: ["Ta Là Hắc Ngộ Không", "tuần đầu khai mở", "dành cho Thiên Mệnh Nhân", "mùa lễ cuối năm", "liên máy chủ"],
  },
  103: {
    heads: ["Hướng Dẫn Nạp Game", "Hướng Dẫn Nhận Kim Cương", "Hướng Dẫn Nhập Code", "Hướng Dẫn Tăng Nhanh Cấp Độ", "Hướng Dẫn Đổi Thần Thạch", "Hướng Dẫn Khôi Phục Tài Khoản", "Quy Định Sử Dụng Tài Khoản", "Hướng Dẫn Cài Đặt Game"],
    tails: ["chi tiết từng bước", "trên điện thoại", "dành cho người mới", "phiên bản mới nhất", "an toàn và nhanh chóng"],
  },
  104: {
    heads: ["Bí Kíp Tân Thủ", "Hệ Thống Pháp Bảo", "Hệ Thống Thần Thú", "Hệ Thống Kết Nghĩa", "Hệ Thống Luyện Đan", "Hệ Thống Tu Tiên", "Bí Kíp Lên Cấp", "Hệ Thống Phó Bản"],
    tails: ["cho người mới chơi", "toàn tập", "mẹo hay cần biết", "tiết kiệm tài nguyên", "ngày đầu tiên"],
  },
  105: {
    heads: ["Đặc Quyền VIP Cấp", "Quà Tặng VIP Hàng Tháng", "Chương Trình Tri Ân VIP", "Hệ Thống Điểm VIP", "Dịch Vụ CSKH VIP", "Ưu Đãi Nạp Dành Riêng VIP"],
    tails: ["Ta Là Hắc Ngộ Không", "quý này", "dành cho Thiên Mệnh Nhân", "cập nhật mới", "chi tiết quyền lợi"],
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
      id: 2000 + (categoryId - 102) * 100 + number,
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
  ...[102, 103, 104, 105].flatMap(generateCategoryPosts),
];
