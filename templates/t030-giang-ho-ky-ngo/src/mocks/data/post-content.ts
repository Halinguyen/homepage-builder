/**
 * MOCK DATA — nội dung HTML của bài viết (trường `content`).
 *
 * API thật trả HTML do CKEditor 5 sinh ra: <h2>, <p>, <ul>, <figure class="image">...
 * Mock dùng chung một mẫu cho mọi bài, chỉ thay tiêu đề.
 */
export function buildMockPostContent(title: string): string {
  return `
<h2 style="text-align:center;">${title.toUpperCase()}<br>KHAI MỞ GIANG HỒ – PHÚC LỢI TẦNG TẦNG LỚP LỚP</h2>
<figure class="image"><img src="/assets/mock/posts/post-cover-01.jpg" alt="${title}"></figure>
<p style="text-align:center;"><strong>Giang Hồ Kỳ Ngộ</strong></p>
<p style="text-align:center;">Hữu Duyên Quay Ngàn Vé - Vô Tình Bá Đạo Giang Hồ</p>
<p>&nbsp;</p>
<p>Thiếu Hiệp thân mến,</p>
<p>Đây là nội dung mẫu (mock) dùng để kiểm tra giao diện trang chi tiết tin tức. Khi kết nối API thật, phần này được thay bằng nội dung biên tập trên CMS.</p>
<p>&nbsp;</p>
<p><strong>1. PHÚC LỢI TÂN THỦ – VÀO GAME LÀ CÓ QUÀ</strong></p>
<p>Ngay khi đăng nhập, Thiếu Hiệp sẽ nhận toàn bộ phần thưởng đăng ký trước mà không cần thực hiện thêm bất kỳ thao tác nào.</p>
<p>Trong 7 ngày đầu:</p>
<ul>
  <li>Nhận Lý Tinh Vân</li>
  <li>Sở hữu Cơ Như Tuyết</li>
  <li>Tự chọn 1 Hiệp Khách SSR</li>
</ul>
<p>Đội hình cơ bản được thiết lập ngay từ đầu, giúp Thiếu Hiệp dễ dàng làm quen với giang hồ.</p>
<p>&nbsp;</p>
<p><strong>2. SỰ KIỆN ĐUA TOP – TRANH TÀI CAO THẤP</strong></p>
<p>Chuỗi sự kiện đua top lực chiến, đua top bang hội diễn ra xuyên suốt tuần đầu khai mở với phần thưởng giá trị dành cho các Thiếu Hiệp dẫn đầu.</p>
<p>Chi tiết xem tại <a href="/tin-tuc">trang tin tức</a>.</p>
<p>&nbsp;</p>
<p><strong>3. LƯU Ý</strong></p>
<ul>
  <li>Phần thưởng được gửi qua thư trong game.</li>
  <li>Mỗi tài khoản chỉ nhận một lần.</li>
</ul>
<p>Chúc Thiếu Hiệp hành tẩu giang hồ vui vẻ!</p>
`.trim();
}
