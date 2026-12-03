import type { RawPost } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — danh sách bài viết của cả 3 chuyên mục.
 *
 * Mỗi phần tử khớp item mà CMS Hub trả về ở GET /website-api/api/frontend/posts
 * (trường `image` và `category` được bổ sung trong src/mocks/mock-db.ts).
 * Thay nội dung mảng này để đổi dữ liệu demo; KHÔNG cần sửa khi chuyển sang API thật.
 */
export type MockPostSeed = Omit<RawPost, "image" | "category">;

/** Bài có thật trên site (giữ nguyên để route mẫu trong README luôn đúng). */
const HAND_WRITTEN_SEEDS: MockPostSeed[] = [
  { id: 1092, category_id: 42, title: '[ƯU ĐÃI THÁNG 10] CƠ HỘI DUY NHẤT SỞ HỮU GÓI TUYỆT PHẨM 0Đ', slug: 'uu-dai-thang-10-co-hoi-duy-nhat-so-huu-goi-tuyet-pham-0d', desc: '[ƯU ĐÃI THÁNG 10] CƠ HỘI DUY NHẤT SỞ HỮU GÓI TUYỆT PHẨM 0Đ', status: 1, status_label: 'HOT', created_at: '2025-10-16T03:07:46.000000Z', published_at: '16/10/2025 - 10:07:46' },
  { id: 740, category_id: 42, title: 'ON Live & Vplay tung siêu sự kiện Tết: Vòng quay may mắn “Chill Tết - Trúng hết”', slug: 'on-live-vplay-tung-sieu-su-kien-tet-vong-quay-may-man-chill-tet-trung-het', desc: 'ON Live & Vplay tung siêu sự kiện Tết: Vòng quay may mắn “Chill Tết - Trúng hết”', status: 2, status_label: 'NEW', created_at: '2025-01-22T07:05:02.000000Z', published_at: '22/01/2025 - 14:05:02' },
  { id: 729, category_id: 42, title: '“Chuyển cổng mới – Buff tốc năm tới” cùng VPlay: Ưu đãi hấp dẫn cùng quà tặng cực khủng', slug: '“chuyen-cong-moi-–-buff-toc-nam-toi”-cung-vplay:-uu-dai-hap-dan-cung-qua-tang-cuc-khung', desc: '“Chuyển cổng mới – Buff tốc năm tới” cùng VPlay: Ưu đãi hấp dẫn cùng quà tặng cực khủng', status: 0, status_label: '', created_at: '2025-01-20T09:09:32.000000Z', published_at: '20/01/2025 - 16:09:32' },
  { id: 692, category_id: 42, title: 'QUY TẮC HOÀN TRẢ 120% TIÊN PHIẾU KHI NẠP ALPHA TEST', slug: 'quy-tac-hoan-tra-120-tien-phieu-khi-nap-alpha-test', desc: 'QUY TẮC HOÀN TRẢ 120% TIÊN PHIẾU KHI NẠP ALPHA TEST', status: 2, status_label: 'NEW', created_at: '2024-11-29T07:57:26.000000Z', published_at: '29/11/2024 - 14:57:26' },
  { id: 691, category_id: 42, title: '【SỰ KIỆN】ĐUA TOP ALPHA TEST NHẬN THẦN THÚ TẠI BẢN CHÍNH THỨC', slug: '【su-kien】dua-top-alpha-test-nhan-than-thu-tai-ban-chinh-thuc', desc: 'ĐUA TOP ALPHA TEST NHẬN THẦN THÚ TẠI BẢN CHÍNH THỨC', status: 2, status_label: 'NEW', created_at: '2024-11-29T07:27:24.000000Z', published_at: '29/11/2024 - 14:27:24' },
  { id: 681, category_id: 42, title: '10:00 NGÀY 28/11 MỞ ALPHA TEST THẦN MA LOẠN VŨ - THAM GIA TRẢI NGHIỆM NHẬN HÀNG NGÀN PHÚC LỢI', slug: '1000-ngay-2811-mo-alpha-test-than-ma-loan-vu-tham-gia-trai-nghiem-nhan-hang-ngan-phuc-loi', desc: '10:00 NGÀY 28/11 MỞ ALPHA TEST THẦN MA LOẠN VŨ - THAM GIA TRẢI NGHIỆM NHẬN HÀNG NGÀN PHÚC LỢI', status: 1, status_label: 'HOT', created_at: '2024-11-27T03:25:04.000000Z', published_at: '27/11/2024 - 10:25:04' },
  { id: 665, category_id: 42, title: 'MIU LÊ - HUỲNH JAMES - PJNBOYS LÀ 3 GƯƠNG MẶT ĐẠI DIỆN CHO GAME THẦN MA LOẠN VŨ', slug: 'miu-le---huỳnh-james---pjnboys-la-3-guong-mat-dai-dien-cho-game-than-ma-loan-vu', desc: 'MIU LÊ - HUỲNH JAMES - PJNBOYS LÀ 3 GƯƠNG MẶT ĐẠI DIỆN CHO GAME THẦN MA LOẠN VŨ', status: 2, status_label: 'NEW', created_at: '2024-11-21T08:46:52.000000Z', published_at: '21/11/2024 - 15:46:52' },
  { id: 664, category_id: 42, title: 'PHÚC LỢI KHI TRỞ THÀNH FAN CỨNG TRÊN FANPAGE THẦN MA LOẠN VŨ', slug: 'phuc-loi-khi-tro-thanh-fan-cung-tren-fanpage-than-ma-loan-vu', desc: 'PHÚC LỢI KHI TRỞ THÀNH FAN CỨNG TRÊN FANPAGE THẦN MA LOẠN VŨ', status: 0, status_label: '', created_at: '2024-11-21T08:42:04.000000Z', published_at: '21/11/2024 - 15:42:04' },
  { id: 663, category_id: 42, title: '【SỰ KIỆN】VÀO GROUP - HÚP BLIND BOX XỊN', slug: '【su-kien】vao-group---hup-blind-box-xin', desc: '【SỰ KIỆN】VÀO GROUP - HÚP BLIND BOX XỊN', status: 0, status_label: '', created_at: '2024-11-21T08:33:26.000000Z', published_at: '21/11/2024 - 15:33:26' },
  { id: 661, category_id: 42, title: '【SỰ KIỆN】LIKE PAGE NGAY - LINH SỦNG TRAO TAY', slug: 'su-kienlike-page-ngay-linh-sung-trao-tay', desc: '【SỰ KIỆN】LIKE PAGE NGAY - LINH SỦNG TRAO TAY', status: 0, status_label: '', created_at: '2024-11-18T10:40:20.000000Z', published_at: '18/11/2024 - 17:40:20' },
  { id: 707, category_id: 43, title: 'CÁCH CHƠI FASHIONISTA', slug: 'cach-choi-fashionista', desc: 'CÁCH CHƠI FASHIONISTA', status: 0, status_label: '', created_at: '2024-12-04T07:37:53.000000Z', published_at: '04/12/2024 - 14:37:53' },
  { id: 706, category_id: 43, title: 'CÁCH CHƠI THÍCH AN NHÀN', slug: 'cach-choi-thich-an-nhan', desc: 'CÁCH CHƠI THÍCH AN NHÀN', status: 0, status_label: '', created_at: '2024-12-04T07:36:19.000000Z', published_at: '04/12/2024 - 14:36:19' },
  { id: 705, category_id: 43, title: 'CÁCH CHƠI CUỒNG PK', slug: 'cach-choi-cuong-pk', desc: 'CÁCH CHƠI CUỒNG PK', status: 0, status_label: '', created_at: '2024-12-04T07:32:46.000000Z', published_at: '04/12/2024 - 14:32:46' },
  { id: 704, category_id: 43, title: 'CÁCH CHƠI MÊ ĐUA TOP', slug: 'cach-choi-me-dua-top', desc: 'CÁCH CHƠI MÊ ĐUA TOP', status: 0, status_label: '', created_at: '2024-12-04T07:30:13.000000Z', published_at: '04/12/2024 - 14:30:13' },
  { id: 689, category_id: 43, title: 'HƯỚNG DẪN NHẬN QUÀ NẠP ĐẦU', slug: 'huong-dan-nhan-qua-nap-dau-1', desc: 'HƯỚNG DẪN NHẬN QUÀ NẠP ĐẦU', status: 0, status_label: '', created_at: '2024-11-28T04:38:09.000000Z', published_at: '28/11/2024 - 11:38:09' },
  { id: 688, category_id: 43, title: 'HƯỚNG DẪN NHẬP GIFTCODE TRẢI NGHIỆM', slug: 'huong-dan-nhap-giftcode-trai-nghiem', desc: 'HƯỚNG DẪN NHẬP GIFTCODE TRẢI NGHIỆM', status: 0, status_label: '', created_at: '2024-11-28T04:18:57.000000Z', published_at: '28/11/2024 - 11:18:57' },
  { id: 687, category_id: 43, title: 'HƯỚNG DẪN NẠP TIÊN PHIẾU TẠI BẢN CHÍNH THỨC', slug: 'huong-dan-nap-tien-phieu-tai-ban-chinh-thuc', desc: 'HƯỚNG DẪN NẠP TIÊN PHIẾU TẠI BẢN CHÍNH THỨC', status: 0, status_label: '', created_at: '2024-11-27T11:16:21.000000Z', published_at: '27/11/2024 - 18:16:21' },
  { id: 685, category_id: 43, title: 'HƯỚNG DẪN TẠO TÀI KHOẢN VPLAYID KHI TRẢI NGHIỆM ALPHA TEST', slug: 'huong-dan-tao-tai-khoan-vplayid-khi-trai-nghiem-alpha-test', desc: 'HƯỚNG DẪN TẠO TÀI KHOẢN VPLAYID KHI TRẢI NGHIỆM ALPHA TEST', status: 0, status_label: '', created_at: '2024-11-27T08:10:21.000000Z', published_at: '27/11/2024 - 15:10:21' },
  { id: 667, category_id: 43, title: 'HÓA THẦN NHẬP MA - DO TA ĐỊNH ĐOẠT', slug: 'hoa-than-nhap-ma-do-ta-dinh-doat', desc: 'HÓA THẦN NHẬP MA - DO TA ĐỊNH ĐOẠT', status: 0, status_label: '', created_at: '2024-11-21T10:19:05.000000Z', published_at: '21/11/2024 - 17:19:05' },
  { id: 666, category_id: 43, title: 'GIỚI THIỆU MÔN PHÁI TRONG THẦN MA LOẠN VŨ', slug: 'gioi-thieu-mon-phai-trong-than-ma-loan-vu', desc: 'GIỚI THIỆU MÔN PHÁI TRONG THẦN MA LOẠN VŨ', status: 0, status_label: '', created_at: '2024-11-21T09:17:07.000000Z', published_at: '21/11/2024 - 16:17:07' },
  { id: 722, category_id: 50, title: 'Chương Trình Đặc Biệt Cho Khách Hàng SVIP', slug: 'chuong-trinh-dac-biet-cho-khach-hang-svip-1', desc: 'BQT game Thần Ma Loạn Vũ xin gửi Quý Tiên Hữu chương trình đặc biệt dành riêng cho SVIP của game!', status: 1, status_label: 'HOT', created_at: '2025-01-07T07:06:04.000000Z', published_at: '07/01/2025 - 14:06:04' },
  { id: 711, category_id: 50, title: 'Đặc quyền VIP', slug: 'dac-quyen-vip-2', desc: 'ĐẶC QUYỀN VIP', status: 1, status_label: 'HOT', created_at: '2024-12-12T07:54:51.000000Z', published_at: '12/12/2024 - 14:54:51' },
];

/* ------------------------- Bài sinh tự động (tất định) ------------------------- */

/** Nhãn xoay vòng cho bài sinh ra: xen kẽ HOT / NEW / không nhãn. */
const GENERATED_LABELS = ["NEW", "", "HOT"] as const;
/** Nhãn -> `status` như CMS (HOT = 1, NEW = 2, thường = 0). */
const STATUS_OF_LABEL: Record<string, number> = { HOT: 1, NEW: 2, "": 0 };
/** Chuyên mục -> id bài sinh ra bắt đầu (giảm dần, thấp hơn mọi id viết tay). */
const GENERATED_ID_START = 600;

/** Tiêu đề bài sinh thêm cho từng chuyên mục (viết hoa như CMS, gồm vài tiêu đề dài để thấy cắt dòng). */
const GENERATED_TITLES: Record<number, string[]> = {
  42: [
    "【SỰ KIỆN】ĐĂNG NHẬP 7 NGÀY NHẬN QUÀ KHỦNG",
    "THÔNG BÁO BẢO TRÌ ĐỊNH KỲ VÀ ĐỀN BÙ CHO TIÊN HỮU",
    "【SỰ KIỆN】MỜI BẠN CÙNG TU TIÊN - CẢ HAI CÙNG NHẬN THƯỞNG",
    "Cập nhật phiên bản mới Thần Ma Ảo Hoá: thêm môn phái và bản đồ mới",
    "ĐUA TOP LỰC CHIẾN CUỐI TUẦN - NHẬN THẦN THÚ ĐỘC QUYỀN",
    "Minigame đoán linh thú trúng ngay vé quay",
    "【SỰ KIỆN】TRI ÂN TIÊN HỮU - GIFTCODE GIỚI HẠN",
    "10:00 NGÀY MỞ MÁY CHỦ MỚI - ƯU ĐÃI NẠP ĐẦU GẤP ĐÔI VÀ HÀNG NGÀN PHÚC LỢI DÀNH CHO TIÊN HỮU THAM GIA SỚM",
    "Điều chỉnh cân bằng môn phái và trang bị đợt này",
    "【SỰ KIỆN】SĂN BOSS THẾ GIỚI MỖI TỐI",
    "Tổng kết sự kiện tháng và công bố người thắng giải",
    "Quà tặng sinh nhật Thần Ma Ảo Hoá: nhận ngay linh sủng giới hạn",
    "THÔNG BÁO XỬ LÝ TÀI KHOẢN VI PHẠM CHÍNH SÁCH",
    "【SỰ KIỆN】CHIA SẺ KHOẢNH KHẮC - TRÚNG QUÀ HIẾM",
  ],
  43: [
    "HƯỚNG DẪN TẠO NHÂN VẬT VÀ CHỌN MÁY CHỦ",
    "CÁCH NHẬN QUÀ ĐĂNG NHẬP HẰNG NGÀY",
    "HƯỚNG DẪN CHỌN MÔN PHÁI PHÙ HỢP VỚI LỐI CHƠI",
    "CÁCH LÊN CẤP NHANH TRONG 3 NGÀY ĐẦU",
    "HƯỚNG DẪN GHÉP ĐỘI VÀ VÀO PHÓ BẢN",
    "HƯỚNG DẪN NÂNG CẤP TRANG BỊ VÀ CƯỜNG HOÁ ĐÚNG CÁCH ĐỂ KHÔNG LÃNG PHÍ TÀI NGUYÊN QUÝ HIẾM",
    "CÁCH NHẬN VÀ NUÔI LINH SỦNG",
    "HƯỚNG DẪN THAM GIA BANG HỘI",
    "HƯỚNG DẪN ĐỔI TÊN NHÂN VẬT VÀ ĐỔI SERVER",
    "CÁCH KIẾM TIÊN PHIẾU MIỄN PHÍ",
    "HƯỚNG DẪN NẠP QUA VÍ ĐIỆN TỬ VÀ THẺ NGÂN HÀNG",
    "HƯỚNG DẪN TẢI VÀ CÀI ĐẶT GAME TRÊN ANDROID",
    "HƯỚNG DẪN TẢI VÀ CÀI ĐẶT GAME TRÊN iOS",
    "NHỮNG LƯU Ý KHI CHƠI TRÊN GIẢ LẬP MÁY TÍNH",
    "CÁCH LIÊN HỆ HỖ TRỢ KHÁCH HÀNG KHI GẶP LỖI",
  ],
  50: [
    "Đặc quyền VIP 1: quà nạp tích luỹ mỗi tuần",
    "Đặc quyền VIP 2: kênh hỗ trợ riêng 24/7",
    "Đặc quyền VIP 3: quà sinh nhật dành riêng cho tiên hữu",
    "Đặc quyền VIP 4: ưu tiên tham gia sự kiện giới hạn",
    "Đặc quyền VIP 5: danh hiệu và khung avatar độc quyền",
    "Bảng quyền lợi chi tiết từng cấp VIP từ VIP 1 đến VIP 15 của game Thần Ma Ảo Hoá",
    "Cách tăng cấp VIP nhanh và tiết kiệm nhất",
    "Chương trình tri ân khách hàng SVIP quý này",
    "Quà tháng dành cho VIP 10 trở lên",
    "Ưu đãi gói nạp độc quyền cho VIP",
    "Hướng dẫn nhận quà VIP mỗi ngày",
    "Đặc quyền VIP: hoàn trả tiên phiếu theo mốc nạp",
    "Chính sách bảo lưu cấp VIP khi chuyển server",
    "Quà tặng VIP dịp lễ Tết",
    "Câu hỏi thường gặp về cấp VIP và đặc quyền",
    "Đặc quyền VIP: được tặng linh sủng khi đạt mốc mới",
    "Quy định và điều khoản của chương trình VIP",
    "Chương trình giới thiệu bạn bè dành cho VIP",
    "Đặc quyền VIP: mở khoá ô túi đồ bổ sung",
    "Ưu đãi dịch vụ chuyển nhượng vật phẩm cho VIP",
    "Cập nhật quyền lợi VIP phiên bản mới",
    "Thông báo thay đổi chính sách VIP từ tháng này",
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
    desc: title,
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
