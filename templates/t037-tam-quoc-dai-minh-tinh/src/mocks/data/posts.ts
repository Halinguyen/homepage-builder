/**
 * MOCK DATA — danh sách bài viết của 3 chuyên mục.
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
  status: number;
  /** "HOT" => được đưa lên đầu danh sách. */
  status_label: string;
  created_at: string;
  published_at: string;
}

/** Bài có thật trên site (giữ nguyên để route mẫu trong README luôn đúng). */
const HAND_WRITTEN_SEEDS: MockPostSeed[] = [
  { id: 1831, category_id: 110, title: 'Hướng Dẫn Cài Đặt Game Trên Điện Thoại', slug: 'huong-dan-cai-dat-game-tren-dien-thoai', status: 1, status_label: 'HOT', created_at: '2026-11-17T15:57:19.000000Z', published_at: '17/11/2026 - 22:57:19' },
  { id: 1830, category_id: 110, title: 'Hướng Dẫn Nạp Ngân Phiếu', slug: 'huong-dan-nap-ngan-phieu', status: 1, status_label: 'HOT', created_at: '2026-11-17T08:23:44.000000Z', published_at: '17/11/2026 - 15:23:44' },
  { id: 1822, category_id: 110, title: 'Hướng Dẫn Cài Game Trên Máy Tính', slug: 'huong-dan-cai-game-tren-may-tinh-4', status: 1, status_label: 'HOT', created_at: '2026-11-12T04:43:18.000000Z', published_at: '12/11/2026 - 11:43:18' },
  { id: 1821, category_id: 110, title: 'Hướng Dẫn Nạp Thanh Toán Trực Tiếp', slug: 'huong-dan-nap-thanh-toan-truc-tiep-9', status: 1, status_label: 'HOT', created_at: '2026-11-12T04:18:56.000000Z', published_at: '12/11/2026 - 11:18:56' },
  { id: 1778, category_id: 110, title: 'Hướng Dẫn Nhập Code Trong Game', slug: 'huong-dan-nhap-code-trong-game-3', status: 1, status_label: 'HOT', created_at: '2026-10-15T10:21:55.000000Z', published_at: '15/10/2026 - 17:21:55' },
  { id: 1810, category_id: 111, title: 'Cơ Chế Đội Hình', slug: 'co-che-doi-hinh', status: 1, status_label: 'HOT', created_at: '2026-11-05T06:46:53.000000Z', published_at: '05/11/2026 - 13:46:53' },
  { id: 1777, category_id: 111, title: 'Tạp Kĩ Giải Trí', slug: 'tap-ki-giai-tri-1', status: 1, status_label: 'HOT', created_at: '2026-10-15T09:50:25.000000Z', published_at: '15/10/2026 - 16:50:25' },
  { id: 1775, category_id: 111, title: 'Hướng Dẫn Cày Cấp Nhanh', slug: 'huong-dan-cay-cap-nhanh-1', status: 1, status_label: 'HOT', created_at: '2026-10-15T07:44:00.000000Z', published_at: '15/10/2026 - 14:44:00' },
  { id: 1774, category_id: 111, title: 'Các Gói Cực Lời Trong Game', slug: 'cac-goi-cuc-loi-trong-game-1', status: 1, status_label: 'HOT', created_at: '2026-10-14T09:25:01.000000Z', published_at: '14/10/2026 - 16:25:01' },
  { id: 1772, category_id: 111, title: 'Viện Quân', slug: 'vien-quan', status: 1, status_label: 'HOT', created_at: '2026-10-14T08:05:50.000000Z', published_at: '14/10/2026 - 15:05:50' },
  { id: 1771, category_id: 111, title: 'Thần Binh', slug: 'than-binh-1', status: 1, status_label: 'HOT', created_at: '2026-10-14T07:20:00.000000Z', published_at: '14/10/2026 - 14:20:00' },
  { id: 1770, category_id: 111, title: 'Hoạt Động Mỹ Nhân', slug: 'hoat-dong-my-nhan', status: 1, status_label: 'HOT', created_at: '2026-10-14T04:13:37.000000Z', published_at: '14/10/2026 - 11:13:37' },
  { id: 1768, category_id: 111, title: 'Tướng Mạnh Đầu Game', slug: 'tuong-manh-dau-game-1', status: 1, status_label: 'HOT', created_at: '2026-10-14T03:05:17.000000Z', published_at: '14/10/2026 - 10:05:17' },
  { id: 1828, category_id: 108, title: 'EVENT ĐUA TOP LỰC CHIẾN ALL SERVER', slug: 'event-dua-top-luc-chien-all-server', status: 1, status_label: 'HOT', created_at: '2026-11-16T04:05:19.000000Z', published_at: '16/11/2026 - 11:05:19' },
  { id: 1826, category_id: 108, title: 'Event Vote App 5 Sao', slug: 'event-vote-app-5-sao', status: 1, status_label: 'HOT', created_at: '2026-11-15T06:10:30.000000Z', published_at: '15/11/2026 - 13:10:30' },
  { id: 1825, category_id: 108, title: 'Tam Quốc Đại Minh Tinh Chính Thức Ra Mắt', slug: 'tam-quoc-dai-minh-tinh-chinh-thuc-ra-mat', status: 1, status_label: 'HOT', created_at: '2026-11-15T05:57:34.000000Z', published_at: '15/11/2026 - 12:57:34' },
  { id: 1812, category_id: 108, title: 'Sự Kiện Vào Group', slug: 'su-kien-vao-group', status: 1, status_label: 'HOT', created_at: '2026-11-09T02:36:24.000000Z', published_at: '09/11/2026 - 09:36:24' },
  { id: 1808, category_id: 108, title: 'Sự kiện server mới Tam Quốc Đại Minh Tinh - Vplay', slug: 'su-kien-server-moi-tam-quoc-dai-minh-tinh-vplay', status: 1, status_label: 'HOT', created_at: '2026-11-05T03:40:10.000000Z', published_at: '05/11/2026 - 10:40:10' },
  { id: 1807, category_id: 108, title: 'Sự Kiện Dự Đoán', slug: 'su-kien-du-doan', status: 1, status_label: 'HOT', created_at: '2026-11-05T03:20:40.000000Z', published_at: '05/11/2026 - 10:20:40' },
  { id: 1806, category_id: 108, title: 'Sự Kiện Follow Page', slug: 'su-kien-follow-page', status: 1, status_label: 'HOT', created_at: '2026-11-05T03:18:10.000000Z', published_at: '05/11/2026 - 10:18:10' },
];

/* ------------------------- Bài sinh tự động (tất định) ------------------------- */

/** Nhãn xoay vòng cho bài sinh ra: xen kẽ HOT / NEW / không nhãn. */
const GENERATED_LABELS = ["NEW", "", "HOT"] as const;
/** Chuyên mục -> id bài sinh ra bắt đầu (giảm dần, thấp hơn mọi id viết tay). */
const GENERATED_ID_START = 1760;

/** Tiêu đề bài sinh thêm cho từng chuyên mục (gồm vài tiêu đề dài để thấy cắt 2 dòng). */
const GENERATED_TITLES: Record<number, string[]> = {
  110: [
    "Hướng Dẫn Đăng Ký Và Đăng Nhập Tài Khoản Vplay",
    "Hướng Dẫn Liên Kết Tài Khoản Facebook Và Google",
    "Hướng Dẫn Chọn Máy Chủ Và Tạo Nhân Vật Lần Đầu",
    "Hướng Dẫn Đổi Tên Nhân Vật Và Đổi Server",
    "Hướng Dẫn Nhận Quà Đăng Nhập Hằng Ngày",
    "Hướng Dẫn Mở Khoá Chức Năng Theo Cấp Độ",
    "Hướng Dẫn Sử Dụng Hòm Thư Và Nhận Thưởng Trong Game",
    "Hướng Dẫn Khôi Phục Mật Khẩu Khi Quên Tài Khoản",
    "Hướng Dẫn Thiết Lập Đồ Hoạ Cho Máy Cấu Hình Thấp",
    "Hướng Dẫn Nhận Và Sử Dụng Giftcode Tân Thủ Tam Quốc Đại Minh Tinh Phiên Bản Mới Nhất",
    "Hướng Dẫn Nạp Qua Ví Điện Tử, Thẻ Ngân Hàng Và Thẻ Cào Trên Cổng Thanh Toán Vplay",
    "Hướng Dẫn Báo Lỗi Và Liên Hệ Hỗ Trợ Khách Hàng",
    "Hướng Dẫn Bật Thông Báo Sự Kiện Trên Điện Thoại",
    "Hướng Dẫn Xem Lịch Sử Giao Dịch Và Đối Soát Ngân Phiếu",
    "Hướng Dẫn Chơi Trên Giả Lập Cho Máy Tính Yếu",
    "Hướng Dẫn Tải Bản Cập Nhật Mới Cho iOS Và Android",
    "Hướng Dẫn Cài Đặt Âm Thanh, Rung Và Chế Độ Tiết Kiệm Pin",
    "Hướng Dẫn Tham Gia Cộng Đồng Fanpage Và Group Chính Thức",
    "Hướng Dẫn Xác Thực Tài Khoản Để Tăng Bảo Mật",
  ],
  111: [
    "Tướng Khởi Đầu Nên Chọn Cho Tân Thủ",
    "Cách Lên Đội Hình Mạnh Trong 7 Ngày Đầu",
    "Thứ Tự Ưu Tiên Nâng Cấp Tướng Và Trang Bị",
    "Cẩn Nang Chiêu Mộ Tướng Miễn Phí Cho Người Mới",
    "Bí Quyết Qua Ải Nhanh Không Tốn Tài Nguyên",
    "Cách Dùng Vé Chiêu Mộ Hiệu Quả Nhất Cho Tân Thủ Tam Quốc Đại Minh Tinh",
    "Hệ Thống Nhiệm Vụ Hằng Ngày Và Phần Thưởng",
    "Tổng Hợp Combo Tướng Cộng Hưởng Đáng Chơi",
    "Cách Tăng Lực Chiến Nhanh Mà Không Cần Nạp",
    "Quy Tắc Khắc Chế Giữa Các Phái Tướng",
    "Hướng Dẫn Gia Nhập Liên Minh Và Nhận Phúc Lợi",
    "Mẹo Nhận Đủ Thể Lực Và Dùng Thể Lực Đúng Cách",
    "Cách Chọn Mỹ Nhân Đồng Hành Phù Hợp Với Đội Hình",
    "Những Sai Lầm Tân Thủ Hay Gặp Trong Tuần Đầu Và Cách Tránh Để Không Lãng Phí Tài Nguyên Quý",
    "Lộ Trình Phát Triển Tài Khoản Từ Cấp 1 Đến Cấp 60",
    "Cách Đánh Phó Bản Và Nhận Trang Bị Hiếm",
  ],
  108: [
    "Sự Kiện Đăng Nhập Nhận Quà 7 Ngày",
    "Sự Kiện Nạp Lần Đầu Nhận Tướng Minh Tinh",
    "Thông Báo Bảo Trì Định Kỳ Và Bồi Thường",
    "Sự Kiện Mừng Cập Nhật Phiên Bản Mới",
    "Minigame Đoán Tướng Trúng Quà Khủng",
    "Thông Báo Mở Máy Chủ Mới Và Ưu Đãi Đặc Biệt Dành Cho Người Chơi Mới Tham Gia",
    "Sự Kiện Cộng Đồng Chia Sẻ Khoảnh Khắc Ăn Quà",
    "Đua Top Liên Minh Nhận Thưởng Cuối Tuần",
    "Sự Kiện Tri Ân Người Chơi Cùng Giftcode Giới Hạn",
    "Cập Nhật Tính Năng Mới Và Cân Bằng Tướng",
    "Sự Kiện Giáng Sinh Tam Quốc Rộn Ràng Quà Tặng",
    "Thông Báo Điều Chỉnh Tỉ Lệ Chiêu Mộ Và Quà Bù",
    "Sự Kiện Đua Top Nạp Tích Luỹ Nhận Thưởng Siêu Lớn Dành Riêng Cho Máy Chủ Mới Vừa Khai Mở",
    "Sự Kiện Săn Boss Thế Giới Mỗi Tối",
    "Thông Báo Xử Lý Tài Khoản Vi Phạm Chính Sách",
    "Sự Kiện Mời Bạn Cùng Chơi Nhận Quà",
    "Tổng Kết Sự Kiện Tháng Và Công Bố Người Thắng",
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
    status: 1,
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
