import { applyLabels, buildFillerPosts } from "./posts-generated.ts";

/**
 * MOCK DATA — danh sách bài viết (tin tức / hướng dẫn / tân thủ / VIP).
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
  /** Nhãn trạng thái của CMS (ví dụ "HOT"). */
  status_label: string;
  created_at: string;
  /** Định dạng của API: "dd/MM/yyyy - HH:mm:ss". */
  published_at: string;
}

/** Bài có sẵn từ dữ liệu live (giữ nguyên slug). Bài bổ sung sinh ở `posts-generated.ts`. */
const CURATED_POST_SEEDS: MockPostSeed[] = [
  { id: 1791, category_id: 56, title: 'CHUỖI SỰ KIỆN ĐUA TOP MÁY CHỦ MỚI - ÂN SƯ VINH DIỆU', slug: 'chuoi-su-kien-dua-top-may-chu-moi-an-su-vinh-dieu', status: 0, status_label: '', created_at: '2026-10-27T10:27:47.000000Z', published_at: '27/10/2026 - 17:27:47' },
  { id: 1789, category_id: 56, title: 'THỜI KHÔNG QUỶ DẠ - Tích Lũy Nạp Mừng Halloween', slug: 'thoi-khong-quy-da-tich-luy-nap-mung-halloween', status: 0, status_label: '', created_at: '2026-10-26T03:10:53.000000Z', published_at: '26/10/2026 - 10:10:53' },
  { id: 1787, category_id: 56, title: 'CẬP NHẬT PHIÊN BẢN MỚI - THỜI KHÔNG QUỶ DẠ', slug: 'cap-nhat-phien-ban-moi-thoi-khong-quy-da', status: 0, status_label: '', created_at: '2026-10-22T10:06:14.000000Z', published_at: '22/10/2026 - 17:06:14' },
  { id: 1779, category_id: 56, title: 'Hồng Nhan Thịnh Điển - TÍch Luỹ Nạp', slug: 'hong-nhan-thinh-dien---tich-luỹ-nap', status: 0, status_label: '', created_at: '2026-10-19T11:08:29.000000Z', published_at: '19/10/2026 - 18:08:29' },
  { id: 1744, category_id: 56, title: 'Siêu Sale 10.10', slug: 'sieu-sale-1010-2', status: 0, status_label: '', created_at: '2026-10-05T09:45:09.000000Z', published_at: '05/10/2026 - 16:45:09' },
  { id: 1743, category_id: 56, title: 'TÍCH LUỸ NẠP ĐẠI TIỆC MA QUÁI', slug: 'tich-luy-nap-dai-tiec-ma-quai', status: 0, status_label: '', created_at: '2026-10-05T09:26:49.000000Z', published_at: '05/10/2026 - 16:26:49' },
  { id: 1735, category_id: 56, title: 'CHUỖI SỰ KIỆN ĐUA TOP MÁY CHỦ MỚI - LỄ HỘI MA QUÁI', slug: 'chuoi-su-kien-dua-top-may-chu-moi-le-hoi-ma-quai', status: 0, status_label: '', created_at: '2026-10-01T03:49:37.000000Z', published_at: '01/10/2026 - 10:49:37' },
  { id: 1726, category_id: 56, title: 'TÍCH LUỸ NẠP THỊNH ĐIỂN NGUYỆT HOA', slug: 'tich-luỹ-nap-thinh-dien-nguyet-hoa', status: 0, status_label: '', created_at: '2026-09-28T04:24:39.000000Z', published_at: '28/09/2026 - 11:24:39' },
  { id: 1723, category_id: 56, title: 'VÂN UYÊN NGẠO ĐẾ – ĐỘC QUYỀN ĐẶT RIÊNG', slug: 'van-uyen-ngao-de-doc-quyen-dat-rieng', status: 0, status_label: '', created_at: '2026-09-25T03:43:07.000000Z', published_at: '25/09/2026 - 10:43:07' },
  { id: 1701, category_id: 56, title: 'TÍCH LUỸ NẠP TRUNG THU – NGUYỆT HOA THỜI KHÔNG', slug: 'tich-luy-nap-trung-thu-nguyet-hoa-thoi-khong', status: 0, status_label: '', created_at: '2026-09-18T10:50:15.000000Z', published_at: '18/09/2026 - 17:50:15' },
  { id: 1700, category_id: 56, title: 'CẬP NHẬT PHIÊN BẢN MỚI - NGUYỆT HOA THỜI KHÔNG', slug: 'cap-nhat-phien-ban-moi---nguyet-hoa-thoi-khong', status: 0, status_label: '', created_at: '2026-09-18T10:02:44.000000Z', published_at: '18/09/2026 - 17:02:44' },
  { id: 1691, category_id: 56, title: 'ƯU ĐÃI ĐỒNG GIÁ - NGUYỆT HOA THỜI KHÔNG', slug: 'uu-dai-dong-gia---nguyet-hoa-thoi-khong', status: 0, status_label: '', created_at: '2026-09-16T04:06:32.000000Z', published_at: '16/09/2026 - 11:06:32' },
  { id: 1675, category_id: 57, title: 'ĐIỀU CHỈNH TÍNH NĂNG BẮN CÁ', slug: 'dieu-chinh-tinh-nang-ban-ca', status: 0, status_label: '', created_at: '2026-09-03T07:13:10.000000Z', published_at: '03/09/2026 - 14:13:10' },
  { id: 1498, category_id: 57, title: 'Quy Định Sử Dụng Tài Khoản', slug: 'quy-dinh-su-dung-tai-khoan-3', status: 0, status_label: '', created_at: '2026-05-16T08:04:06.000000Z', published_at: '16/05/2026 - 15:04:06' },
  { id: 1166, category_id: 57, title: 'Hướng Dẫn Nạp Game Bằng Hình Thức Thanh Toán XSOLA (Dành Cho Tiên Hữu Ở Nước Ngoài)', slug: 'huong-dan-nap-game-bang-hinh-thuc-thanh-toan-xsola-(danh-cho-tien-huu-o-nuoc-ngoai)', status: 0, status_label: '', created_at: '2025-12-01T02:56:44.000000Z', published_at: '01/12/2025 - 09:56:44' },
  { id: 1149, category_id: 57, title: 'Hướng Dẫn Nạp Game Bằng Hình Thức Thanh Toán HELLO CLEVER (Dành Cho Tiên Hữu Ở Nước Ngoài)', slug: 'huong-dan-nap-game-bang-hinh-thuc-thanh-toan-hello-clever-danh-cho-tien-huu-o-nuoc-ngoai', status: 0, status_label: '', created_at: '2025-11-24T08:00:54.000000Z', published_at: '24/11/2025 - 15:00:54' },
  { id: 1103, category_id: 57, title: 'Hướng dẫn cài đặt Thời Không Chi Mộng thông qua Google Play Game', slug: 'huong-dan-cai-dat-thoi-khong-chi-mong-thong-qua-google-play-game', status: 0, status_label: '', created_at: '2025-10-28T03:40:18.000000Z', published_at: '28/10/2025 - 10:40:18' },
  { id: 1073, category_id: 57, title: 'Quyết Chiến Đến Cùng', slug: 'quyet-chien-den-cung', status: 0, status_label: '', created_at: '2025-09-25T16:23:08.000000Z', published_at: '25/09/2025 - 23:23:08' },
  { id: 1071, category_id: 57, title: 'Tọa Kỵ Phi Hành', slug: 'toa-kỵ-phi-hanh', status: 0, status_label: '', created_at: '2025-09-25T16:10:30.000000Z', published_at: '25/09/2025 - 23:10:30' },
  { id: 1051, category_id: 57, title: 'Quy Tắc Liên Thông Máy Chủ Và Sự Kiện Liên Thông', slug: 'quy-tac-lien-thong-may-chu-va-su-kien-lien-thong', status: 0, status_label: '', created_at: '2025-09-09T04:54:08.000000Z', published_at: '09/09/2025 - 11:54:08' },
  { id: 1037, category_id: 57, title: 'Sự Kiện PK IDOL', slug: 'su-kien-pk-idol', status: 0, status_label: '', created_at: '2025-09-03T16:56:54.000000Z', published_at: '03/09/2025 - 23:56:54' },
  { id: 1035, category_id: 57, title: 'Chuyển Phái Vô Hạn', slug: 'chuyen-phai-vo-han', status: 2, status_label: 'NEW', created_at: '2025-09-03T10:53:49.000000Z', published_at: '03/09/2025 - 17:53:49' },
  { id: 1025, category_id: 57, title: 'Mê Mua Sắm - Sự Kiện Khuyến Mãi Linh Thạch', slug: 'me-mua-sam-su-kien-khuyen-mai-linh-thach', status: 0, status_label: '', created_at: '2025-08-26T05:26:52.000000Z', published_at: '26/08/2025 - 12:26:52' },
  { id: 990, category_id: 57, title: 'Hướng Dẫn Nạp Game Bằng Hình Thức Thanh Toán VTCPAY (Dành Cho Tiên Hữu Ở Nước Ngoài)', slug: 'huong-dan-nap-game-bang-hinh-thuc-thanh-toan-vtcpay-(danh-cho-tien-huu-o-nuoc-ngoai)', status: 0, status_label: '', created_at: '2025-08-20T05:22:11.000000Z', published_at: '20/08/2025 - 12:22:11' },
  { id: 1023, category_id: 58, title: 'Bí Kiếp Tân Thủ-Ngày 5', slug: 'bi-kiep-tan-thu-ngay-5', status: 0, status_label: '', created_at: '2025-08-25T05:23:52.000000Z', published_at: '25/08/2025 - 12:23:52' },
  { id: 1022, category_id: 58, title: 'Tổng Hợp Các Sự Kiện Ra Mắt Máy Chủ Mới Ngày 5', slug: 'tong-hop-cac-su-kien-ra-mat-may-chu-moi-ngay-5-1', status: 0, status_label: '', created_at: '2025-08-25T05:21:27.000000Z', published_at: '25/08/2025 - 12:21:27' },
  { id: 1021, category_id: 58, title: 'Bí Kiếp Tân Thủ-Ngày 4', slug: 'bi-kiep-tan-thu-ngay-4', status: 0, status_label: '', created_at: '2025-08-24T01:37:20.000000Z', published_at: '24/08/2025 - 08:37:20' },
  { id: 1020, category_id: 58, title: 'Tổng Hợp Các Sự Kiện Ra Mắt Máy Chủ Mới Ngày 4', slug: 'tong-hop-cac-su-kien-ra-mat-may-chu-moi-ngay-4-1', status: 0, status_label: '', created_at: '2025-08-24T01:31:31.000000Z', published_at: '24/08/2025 - 08:31:31' },
  { id: 1019, category_id: 58, title: 'Tổng Hợp Các Sự Kiện Ra Mắt Máy Chủ Mới Ngày 3', slug: 'tong-hop-cac-su-kien-ra-mat-may-chu-moi-ngay-3-1', status: 0, status_label: '', created_at: '2025-08-23T00:26:32.000000Z', published_at: '23/08/2025 - 07:26:32' },
  { id: 1018, category_id: 58, title: 'Bí Kiếp Tân Thủ-Ngày 2', slug: 'bi-kiep-tan-thu-ngay-2', status: 0, status_label: '', created_at: '2025-08-22T04:23:13.000000Z', published_at: '22/08/2025 - 11:23:13' },
  { id: 1017, category_id: 58, title: 'Tổng Hợp Các Sự Kiện Ra Mắt Máy Chủ Mới Ngày 2', slug: 'tong-hop-cac-su-kien-ra-mat-may-chu-moi-ngay-2-1', status: 0, status_label: '', created_at: '2025-08-22T04:21:45.000000Z', published_at: '22/08/2025 - 11:21:45' },
  { id: 1008, category_id: 58, title: 'Bí Kiếp Tân Thủ-Ngày 1', slug: 'bi-kiep-tan-thu-ngay-1', status: 0, status_label: '', created_at: '2025-08-20T06:43:07.000000Z', published_at: '20/08/2025 - 13:43:07' },
  { id: 1007, category_id: 58, title: 'Tổng Hợp Các Sự Kiện Ra Mắt Máy Chủ Mới Ngày 1', slug: 'tong-hop-cac-su-kien-ra-mat-may-chu-moi-ngay-1-1', status: 0, status_label: '', created_at: '2025-08-20T06:41:55.000000Z', published_at: '20/08/2025 - 13:41:55' },
  { id: 1006, category_id: 58, title: 'Hướng Dẫn Cách Tăng VIP', slug: 'huong-dan-cach-tang-vip-1', status: 0, status_label: '', created_at: '2025-08-20T06:41:11.000000Z', published_at: '20/08/2025 - 13:41:11' },
  { id: 1005, category_id: 58, title: 'Hệ Thống Cường Hoá Trang Bị', slug: 'he-thong-cuong-hoa-trang-bi-1', status: 0, status_label: '', created_at: '2025-08-20T06:40:12.000000Z', published_at: '20/08/2025 - 13:40:12' },
  { id: 1004, category_id: 58, title: 'Tính Năng Thần Long', slug: 'tinh-nang-than-long-1', status: 0, status_label: '', created_at: '2025-08-20T06:39:34.000000Z', published_at: '20/08/2025 - 13:39:34' },
  { id: 1031, category_id: 59, title: 'Thời Không Vương Giả', slug: 'thoi-khong-vuong-gia-1', status: 0, status_label: '', created_at: '2025-08-30T05:31:30.000000Z', published_at: '30/08/2025 - 12:31:30' },
  { id: 1012, category_id: 59, title: 'Sự Kiện Quán Danh Thời Không', slug: 'su-kien-quan-danh-thoi-khong-1', status: 0, status_label: '', created_at: '2025-08-20T13:51:30.000000Z', published_at: '20/08/2025 - 20:51:30' },
  { id: 963, category_id: 59, title: 'Hệ Thống Điểm VIP Trong Game', slug: 'he-thong-diem-vip-trong-game-1', status: 0, status_label: '', created_at: '2025-08-19T15:05:36.000000Z', published_at: '19/08/2025 - 22:05:36' },
];

/** Số bài tối thiểu mỗi chuyên mục (đủ để thử khung cuộn 24+ bài). */
const POSTS_PER_CATEGORY = 30;

/** Toàn bộ bài mock: bài có sẵn + bài sinh thêm, mới nhất trước trong từng chuyên mục. */
export const MOCK_POST_SEEDS: MockPostSeed[] = applyLabels([
  ...CURATED_POST_SEEDS,
  ...buildFillerPosts(CURATED_POST_SEEDS, POSTS_PER_CATEGORY),
]);
