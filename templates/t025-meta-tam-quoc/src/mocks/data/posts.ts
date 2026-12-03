import { buildFillerPosts, applyLabels } from "./posts-generated.ts";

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

/** Bài có sẵn từ dữ liệu live (giữ nguyên slug). Bài bổ sung sinh ở `posts-generated.ts`. */
const CURATED_POST_SEEDS: MockPostSeed[] = [
  { id: 1805, category_id: 63, title: 'Danh sách Quán danh server tháng 11 năm 2026', slug: 'danh-sach-quan-danh-server-thang-11-nam-2026-1', status: 0, status_label: '', created_at: '2026-11-04T10:33:26.000000Z', published_at: '04/11/2026 - 17:33:26' },
  { id: 1741, category_id: 63, title: 'Danh sách Quán danh server tháng 10 năm 2026', slug: 'danh-sach-quan-danh-server-thang-10-nam-2026', status: 0, status_label: '', created_at: '2026-10-05T07:22:13.000000Z', published_at: '05/10/2026 - 14:22:13' },
  { id: 1676, category_id: 63, title: 'Danh sách Quán danh server tháng 9 năm 2026', slug: 'danh-sach-quan-danh-server-thang-9-nam-2026', status: 0, status_label: '', created_at: '2026-09-03T08:50:19.000000Z', published_at: '03/09/2026 - 15:50:19' },
  { id: 1617, category_id: 63, title: 'Danh sách Quán Danh server tháng 8 năm 2026', slug: 'danh-sach-quan-danh-server-thang-8-nam-2026-1', status: 0, status_label: '', created_at: '2026-08-03T08:50:33.000000Z', published_at: '03/08/2026 - 15:50:33' },
  { id: 1565, category_id: 63, title: 'Danh sách Quán Danh server tháng 7 năm 2026', slug: 'danh-sach-quan-danh-server-thang-7-nam-2026', status: 0, status_label: '', created_at: '2026-07-01T08:08:53.000000Z', published_at: '01/07/2026 - 15:08:53' },
  { id: 1564, category_id: 63, title: 'Thông báo cập nhật thông tin theo Nghị Định 147', slug: 'thong-bao-cap-nhat-thong-tin-theo-nghi-dinh-147-1', status: 0, status_label: '', created_at: '2026-07-01T06:42:48.000000Z', published_at: '01/07/2026 - 13:42:48' },
  { id: 1515, category_id: 63, title: 'Danh sách quán danh server tháng 6 năm 2026', slug: 'danh-sach-quan-danh-server-thang-6-nam-2026', status: 0, status_label: '', created_at: '2026-06-01T09:44:29.000000Z', published_at: '01/06/2026 - 16:44:29' },
  { id: 1493, category_id: 63, title: 'LANDING VQMM – NẠP CƯỚC MAY MẮN, QUÀ BAY NGẬP KHO', slug: 'landing-vqmm-–-nap-cuoc-may-man,-qua-bay-ngap-kho-1', status: 0, status_label: '', created_at: '2026-05-14T09:56:36.000000Z', published_at: '14/05/2026 - 16:56:36' },
  { id: 1466, category_id: 63, title: 'Danh sách Quán danh server tháng 5 năm 2026', slug: 'danh-sach-quan-danh-server-thang-5-nam-2026', status: 0, status_label: '', created_at: '2026-05-02T10:44:06.000000Z', published_at: '02/05/2026 - 17:44:06' },
  { id: 1379, category_id: 63, title: 'Danh sách Quán danh server tháng 4 năm 2026', slug: 'danh-sach-quan-danh-server-thang-4-nam-2026', status: 0, status_label: '', created_at: '2026-04-01T09:54:33.000000Z', published_at: '01/04/2026 - 16:54:33' },
  { id: 1329, category_id: 63, title: 'Danh sách quán danh server tháng 3 năm 2026', slug: 'danh-sach-quan-danh-server-thang-3-nam-2026', status: 0, status_label: '', created_at: '2026-03-03T04:29:34.000000Z', published_at: '03/03/2026 - 11:29:34' },
  { id: 1295, category_id: 63, title: 'Danh sách Quán Danh Server tháng 2 năm 2026', slug: 'danh-sach-quan-danh-server-thang-2-nam-2026', status: 0, status_label: '', created_at: '2026-02-01T13:05:29.000000Z', published_at: '01/02/2026 - 20:05:29' },
  { id: 1233, category_id: 63, title: 'Danh sách Quán Danh Server Tháng 1 năm 2016', slug: 'danh-sach-quan-danh-server-thang-1-nam-2016', status: 0, status_label: '', created_at: '2026-01-02T12:35:46.000000Z', published_at: '02/01/2026 - 19:35:46' },
  { id: 1167, category_id: 63, title: 'Danh sách quán danh server tháng 12', slug: 'danh-sach-quan-danh-server-thang-12-1', status: 0, status_label: '', created_at: '2025-12-01T09:56:19.000000Z', published_at: '01/12/2025 - 16:56:19' },
  { id: 1108, category_id: 63, title: 'Danh sách Quán Danh Server Tháng 11', slug: 'danh-sach-quan-danh-server-thang-11-1', status: 0, status_label: '', created_at: '2025-11-03T04:47:56.000000Z', published_at: '03/11/2025 - 11:47:56' },
  { id: 1078, category_id: 63, title: 'Danh sách Quán Danh Server Tháng 10', slug: 'danh-sach-quan-danh-server-thang-10-1', status: 0, status_label: '', created_at: '2025-10-01T08:16:15.000000Z', published_at: '01/10/2025 - 15:16:15' },
  { id: 1032, category_id: 63, title: 'Danh sách Quán Danh Server tháng 9', slug: 'danh-sach-quan-danh-server-thang-9', status: 0, status_label: '', created_at: '2025-09-01T09:10:18.000000Z', published_at: '01/09/2025 - 16:10:18' },
  { id: 951, category_id: 63, title: 'Danh sách Quán danh server tháng 8', slug: 'danh-sach-quan-danh-server-thang-8', status: 0, status_label: '', created_at: '2025-08-01T03:18:20.000000Z', published_at: '01/08/2025 - 10:18:20' },
  { id: 909, category_id: 63, title: 'Ngày 7 chơi gì tại game Mê Ta Tam Quốc', slug: 'ngay-7-choi-gi-tai-game-me-ta-tam-quoc', status: 0, status_label: '', created_at: '2025-07-02T02:34:04.000000Z', published_at: '02/07/2025 - 09:34:04' },
  { id: 908, category_id: 63, title: 'Danh sách Quán Danh Server tháng 7', slug: 'danh-sach-quan-danh-server-thang-7', status: 0, status_label: '', created_at: '2025-07-01T04:22:20.000000Z', published_at: '01/07/2025 - 11:22:20' },
  { id: 907, category_id: 63, title: 'Ngày 6 chơi gì tại game Mê Ta Tam Quốc', slug: 'ngay-6-choi-gi-tai-game-me-ta-tam-quoc', status: 0, status_label: '', created_at: '2025-07-01T02:17:47.000000Z', published_at: '01/07/2025 - 09:17:47' },
  { id: 905, category_id: 63, title: 'Ngày 5 chơi gì tại game Mê Ta Tam Quốc', slug: 'ngay-5-choi-gi-tai-game-me-ta-tam-quoc', status: 0, status_label: '', created_at: '2025-06-30T02:40:16.000000Z', published_at: '30/06/2025 - 09:40:16' },
  { id: 904, category_id: 63, title: 'Ngày 4 chơi gì tại game Mê Ta Tam Quốc', slug: 'ngay-4-choi-gi-tai-game-me-ta-tam-quoc', status: 0, status_label: '', created_at: '2025-06-27T11:42:16.000000Z', published_at: '27/06/2025 - 18:42:16' },
  { id: 903, category_id: 63, title: 'Ngày 3 chơi gì tại game Mê Ta Tam Quốc', slug: 'ngay-3-choi-gi-tai-game-me-ta-tam-quoc', status: 0, status_label: '', created_at: '2025-06-27T11:28:55.000000Z', published_at: '27/06/2025 - 18:28:55' },
  { id: 902, category_id: 63, title: 'Danh sách Quán Danh Server tháng 6', slug: 'danh-sach-quan-danh-server-thang-6', status: 0, status_label: '', created_at: '2025-06-27T02:26:47.000000Z', published_at: '27/06/2025 - 09:26:47' },
  { id: 901, category_id: 63, title: 'Ngày 2 chơi gì tại game Mê Ta Tam Quốc', slug: 'ngay-2-choi-gi-tai-game-me-ta-tam-quoc', status: 0, status_label: '', created_at: '2025-06-27T02:21:01.000000Z', published_at: '27/06/2025 - 09:21:01' },
  { id: 899, category_id: 63, title: 'Ngày đầu chơi gì tại Mê Ta Tam Quốc', slug: 'ngay-dau-choi-gi-tai-me-ta-tam-quoc', status: 0, status_label: '', created_at: '2025-06-26T00:19:53.000000Z', published_at: '26/06/2025 - 07:19:53' },
  { id: 897, category_id: 63, title: 'Mê Ta Tam Quốc - Vplay chính thức ra mắt', slug: 'me-ta-tam-quoc-vplay-chinh-thuc-ra-mat', status: 1, status_label: 'HOT', created_at: '2025-06-25T09:06:22.000000Z', published_at: '25/06/2025 - 16:06:22' },
  { id: 877, category_id: 63, title: 'Giftcode Mê Ta Tam Quốc mới nhất và cách sử dụng', slug: 'giftcode-me-ta-tam-quoc-moi-nhat-va-cach-su-dung', status: 1, status_label: 'HOT', created_at: '2025-06-17T11:59:35.000000Z', published_at: '17/06/2025 - 18:59:35' },
  { id: 1819, category_id: 64, title: 'Phụng Vũ Cửu Thiên', slug: 'phung-vu-cuu-thien-1', status: 0, status_label: '', created_at: '2026-11-12T02:44:09.000000Z', published_at: '12/11/2026 - 09:44:09' },
  { id: 1809, category_id: 64, title: 'Mỹ Nhân Tâm Kế', slug: 'mỹ-nhan-tam-ke-3', status: 0, status_label: '', created_at: '2026-11-05T06:32:20.000000Z', published_at: '05/11/2026 - 13:32:20' },
  { id: 1798, category_id: 64, title: 'Hoả Phụng Cầm Âm', slug: 'hoa-phung-cam-am-1', status: 0, status_label: '', created_at: '2026-10-30T03:49:46.000000Z', published_at: '30/10/2026 - 10:49:46' },
  { id: 1786, category_id: 64, title: 'Qủy Nhận Thần Phong', slug: 'quy-nhan-than-phong-3', status: 0, status_label: '', created_at: '2026-10-22T06:23:48.000000Z', published_at: '22/10/2026 - 13:23:48' },
  { id: 1749, category_id: 64, title: 'Sủng Quán Hậu Đình', slug: 'sung-quan-hau-dinh', status: 0, status_label: '', created_at: '2026-10-08T02:52:39.000000Z', published_at: '08/10/2026 - 09:52:39' },
  { id: 1736, category_id: 64, title: 'Hồng Đồ Bá Nghiệp', slug: 'hong-do-ba-nghiep-3', status: 0, status_label: '', created_at: '2026-10-01T08:17:18.000000Z', published_at: '01/10/2026 - 15:17:18' },
  { id: 1729, category_id: 64, title: 'Diệm Nỏ Thần Uy', slug: 'diem-no-than-uy-6', status: 0, status_label: '', created_at: '2026-09-28T08:39:59.000000Z', published_at: '28/09/2026 - 15:39:59' },
  { id: 1728, category_id: 64, title: 'Nguyệt Cung Tiên Ảnh', slug: 'nguyet-cung-tien-anh-1', status: 0, status_label: '', created_at: '2026-09-28T08:38:48.000000Z', published_at: '28/09/2026 - 15:38:48' },
  { id: 1727, category_id: 64, title: 'Chiêu Vi Ngọc Hậu', slug: 'chieu-vi-ngoc-hau', status: 0, status_label: '', created_at: '2026-09-28T08:35:00.000000Z', published_at: '28/09/2026 - 15:35:00' },
  { id: 1679, category_id: 64, title: 'Hồn Nhẫn U Hoa', slug: 'hon-nhan-u-hoa', status: 0, status_label: '', created_at: '2026-09-03T09:12:55.000000Z', published_at: '03/09/2026 - 16:12:55' },
  { id: 1678, category_id: 64, title: 'Lam Vũ Diệu Thế', slug: 'lam-vu-dieu-the-4', status: 0, status_label: '', created_at: '2026-09-03T09:08:46.000000Z', published_at: '03/09/2026 - 16:08:46' },
  { id: 1677, category_id: 64, title: 'Sương Thiên Tuyết Cơ', slug: 'suong-thien-tuyet-co', status: 0, status_label: '', created_at: '2026-09-03T09:07:41.000000Z', published_at: '03/09/2026 - 16:07:41' },
  { id: 1659, category_id: 64, title: 'Giai Nhân Thư Vận', slug: 'giai-nhan-thu-van', status: 0, status_label: '', created_at: '2026-08-18T10:31:45.000000Z', published_at: '18/08/2026 - 17:31:45' },
  { id: 1631, category_id: 64, title: 'Thánh Sứ Bình Minh', slug: 'thanh-su-binh-minh', status: 0, status_label: '', created_at: '2026-08-06T10:25:48.000000Z', published_at: '06/08/2026 - 17:25:48' },
  { id: 1618, category_id: 64, title: 'Thất Bảo Linh Lung', slug: 'that-bao-linh-lung-4', status: 0, status_label: '', created_at: '2026-08-03T09:01:49.000000Z', published_at: '03/08/2026 - 16:01:49' },
  { id: 1602, category_id: 64, title: 'Minh Giới Quân Lâm', slug: 'minh-gioi-quan-lam', status: 0, status_label: '', created_at: '2026-07-27T08:16:11.000000Z', published_at: '27/07/2026 - 15:16:11' },
  { id: 1601, category_id: 64, title: 'Ngọc Nhan Lưu Phương', slug: 'ngoc-nhan-luu-phuong', status: 0, status_label: '', created_at: '2026-07-27T08:11:20.000000Z', published_at: '27/07/2026 - 15:11:20' },
  { id: 1600, category_id: 64, title: 'Ngọc Diện Yêu Cơ', slug: 'ngoc-dien-yeu-co', status: 0, status_label: '', created_at: '2026-07-27T08:07:05.000000Z', published_at: '27/07/2026 - 15:07:05' },
  { id: 1599, category_id: 64, title: 'Tạo Thế Thần Nông', slug: 'tao-the-than-nong-4', status: 0, status_label: '', created_at: '2026-07-27T08:02:04.000000Z', published_at: '27/07/2026 - 15:02:04' },
  { id: 1558, category_id: 64, title: 'Xích Diễm Ngục Chủ', slug: 'xich-diem-nguc-chu', status: 0, status_label: '', created_at: '2026-06-25T05:01:16.000000Z', published_at: '25/06/2026 - 12:01:16' },
  { id: 1557, category_id: 64, title: 'Giai Nhân Lệ Ngọc', slug: 'giai-nhan-le-ngoc', status: 0, status_label: '', created_at: '2026-06-25T04:54:52.000000Z', published_at: '25/06/2026 - 11:54:52' },
  { id: 1541, category_id: 64, title: 'Máy Chủ Mới - Nạp Ngay Nhận Quà Liền Tay', slug: 'may-chu-moi-nap-ngay-nhan-qua-lien-tay-1', status: 0, status_label: '', created_at: '2026-06-15T10:52:08.000000Z', published_at: '15/06/2026 - 17:52:08' },
  { id: 1535, category_id: 64, title: 'Hào Quang Ánh Dương', slug: 'hao-quang-anh-duong', status: 0, status_label: '', created_at: '2026-06-15T09:22:16.000000Z', published_at: '15/06/2026 - 16:22:16' },
  { id: 1534, category_id: 64, title: 'Quỷ Nhận Thần Phong', slug: 'quỷ-nhan-than-phong-2', status: 0, status_label: '', created_at: '2026-06-15T09:15:17.000000Z', published_at: '15/06/2026 - 16:15:17' },
  { id: 1510, category_id: 64, title: 'Mị Ảnh Khuynh Quốc', slug: 'mi-anh-khuynh-quoc', status: 0, status_label: '', created_at: '2026-05-29T02:58:00.000000Z', published_at: '29/05/2026 - 09:58:00' },
  { id: 1501, category_id: 64, title: 'Loạn Thế Hồng Nhan', slug: 'loan-the-hong-nhan', status: 0, status_label: '', created_at: '2026-05-21T08:16:14.000000Z', published_at: '21/05/2026 - 15:16:14' },
  { id: 1497, category_id: 64, title: 'Thượng Cổ Chí Tôn', slug: 'thuong-co-chi-ton', status: 0, status_label: '', created_at: '2026-05-15T03:23:01.000000Z', published_at: '15/05/2026 - 10:23:01' },
  { id: 1486, category_id: 64, title: 'Diễm Nỏ Thần Uy', slug: 'diem-no-than-uy-4', status: 0, status_label: '', created_at: '2026-05-07T07:40:37.000000Z', published_at: '07/05/2026 - 14:40:37' },
  { id: 1470, category_id: 64, title: 'Vị Thần Ánh Sáng', slug: 'vi-than-anh-sang', status: 0, status_label: '', created_at: '2026-05-04T08:59:21.000000Z', published_at: '04/05/2026 - 15:59:21' },
  { id: 1458, category_id: 64, title: 'Phương Hoa Cẩm Niên', slug: 'phuong-hoa-cam-nien', status: 0, status_label: '', created_at: '2026-04-23T08:00:41.000000Z', published_at: '23/04/2026 - 15:00:41' },
  { id: 1160, category_id: 65, title: 'Hướng Dẫn Nạp Game Bằng Hình Thức Thanh Toán Hello Clever', slug: 'huong-dan-nap-game-bang-hinh-thuc-thanh-toan-hello-clever-2', status: 0, status_label: '', created_at: '2025-11-27T11:04:00.000000Z', published_at: '27/11/2025 - 18:04:00' },
  { id: 1016, category_id: 65, title: 'Lịch thời gian sự kiện cố định theo thời gian mở server', slug: 'lich-thoi-gian-su-kien-co-dinh-theo-thoi-gian-mo-server', status: 0, status_label: '', created_at: '2025-08-21T09:35:05.000000Z', published_at: '21/08/2025 - 16:35:05' },
  { id: 891, category_id: 65, title: 'Chủ Công hỏi Tiểu Bạch trả lời', slug: 'chu-cong-hoi-tieu-bach-tra-loi', status: 0, status_label: '', created_at: '2025-06-23T12:34:27.000000Z', published_at: '23/06/2025 - 19:34:27' },
  { id: 890, category_id: 65, title: 'Cách nạp game Mê Ta Tam Quốc hiệu quả', slug: 'cach-nap-game-me-ta-tam-quoc-hieu-qua', status: 0, status_label: '', created_at: '2025-06-23T10:59:30.000000Z', published_at: '23/06/2025 - 17:59:30' },
  { id: 889, category_id: 65, title: 'Đề cử đội hình phe Ma', slug: 'de-cu-doi-hinh-phe-ma-1', status: 0, status_label: '', created_at: '2025-06-23T10:48:01.000000Z', published_at: '23/06/2025 - 17:48:01' },
  { id: 888, category_id: 65, title: 'Đề cử đội hình phe Thần', slug: 'de-cu-doi-hinh-phe-than-1', status: 0, status_label: '', created_at: '2025-06-23T10:40:26.000000Z', published_at: '23/06/2025 - 17:40:26' },
  { id: 887, category_id: 65, title: 'Đội hình đề cử phe Ngô', slug: 'doi-hinh-de-cu-phe-ngo', status: 0, status_label: '', created_at: '2025-06-23T10:34:22.000000Z', published_at: '23/06/2025 - 17:34:22' },
  { id: 886, category_id: 65, title: 'Đội hình đề cử phe Thục', slug: 'doi-hinh-de-cu-phe-thuc-1', status: 0, status_label: '', created_at: '2025-06-23T10:28:59.000000Z', published_at: '23/06/2025 - 17:28:59' },
  { id: 885, category_id: 65, title: 'Đội hình đề cử phe Ngụy', slug: 'doi-hinh-de-cu-phe-nguy', status: 0, status_label: '', created_at: '2025-06-23T10:22:22.000000Z', published_at: '23/06/2025 - 17:22:22' },
  { id: 883, category_id: 65, title: 'Hướng dẫn lấy thông tin tài khoản', slug: 'huong-dan-lay-thong-tin-tai-khoan', status: 0, status_label: '', created_at: '2025-06-23T04:43:47.000000Z', published_at: '23/06/2025 - 11:43:47' },
  { id: 882, category_id: 65, title: 'Bí kíp tân thủ', slug: 'bi-kip-tan-thu', status: 0, status_label: '', created_at: '2025-06-23T04:15:48.000000Z', published_at: '23/06/2025 - 11:15:48' },
  { id: 880, category_id: 65, title: 'Hướng dẫn thanh toán bằng ví VTCpay dành cho khách nước ngoài', slug: 'huong-dan-thanh-toan-bang-vi-vtcpay-danh-cho-khach-nuoc-ngoai-1', status: 1, status_label: 'HOT', created_at: '2025-06-21T07:59:58.000000Z', published_at: '21/06/2025 - 14:59:58' },
  { id: 876, category_id: 65, title: 'Hướng dẫn thanh toán trực tiếp', slug: 'huong-dan-thanh-toan-truc-tiep', status: 1, status_label: 'HOT', created_at: '2025-06-13T13:17:36.000000Z', published_at: '13/06/2025 - 20:17:36' },
  { id: 874, category_id: 65, title: 'Hướng dẫn tân thủ', slug: 'huong-dan-tan-thu-3', status: 0, status_label: '', created_at: '2025-06-13T11:11:14.000000Z', published_at: '13/06/2025 - 18:11:14' },
  { id: 873, category_id: 65, title: 'Hướng dẫn chuyển đổi tài khoản', slug: 'huong-dan-chuyen-doi-tai-khoan-2', status: 0, status_label: '', created_at: '2025-06-13T10:48:44.000000Z', published_at: '13/06/2025 - 17:48:44' },
  { id: 872, category_id: 65, title: 'Cách nạp game Mê Ta Tam Quốc', slug: 'cach-nap-game-me-ta-tam-quoc', status: 1, status_label: 'HOT', created_at: '2025-06-13T10:17:39.000000Z', published_at: '13/06/2025 - 17:17:39' },
];

/** Số bài tối thiểu mỗi chuyên mục (đủ để thử khung cuộn 24+ bài). */
const POSTS_PER_CATEGORY = 36;

/** Toàn bộ bài mock: bài có sẵn + bài sinh thêm, mới nhất trước trong từng chuyên mục. */
export const MOCK_POST_SEEDS: MockPostSeed[] = applyLabels([
  ...CURATED_POST_SEEDS,
  ...buildFillerPosts(CURATED_POST_SEEDS, POSTS_PER_CATEGORY),
]);
