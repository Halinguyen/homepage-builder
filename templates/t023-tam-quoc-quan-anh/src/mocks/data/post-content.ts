/**
 * MOCK DATA — nội dung HTML của bài viết (trường `content`).
 *
 * API thật trả HTML do CKEditor 5 sinh ra: <h2>, <p>, <ul>, <figure class="image">...
 * Mock dùng chung một mẫu cho mọi bài, chỉ thay tiêu đề.
 */
export function buildMockPostContent(title: string): string {
  return `
<h2 style="text-align:center;">${title.toUpperCase()}<br>KHAI MỞ CHIẾN TRƯỜNG – PHÚC LỢI TẦNG TẦNG LỚP LỚP</h2>
<figure class="image"><img src="/assets/mock/posts/post-cover-01.jpg" alt="${title}"></figure>
<p style="text-align:center;"><strong>Tam Quốc Quần Anh</strong></p>
<p style="text-align:center;">Tam Quốc Khởi Tranh - Nhận Ngàn Vé Quay</p>
<p>&nbsp;</p>
<p>Chúa Công thân mến,</p>
<p>Đây là nội dung mẫu (mock) dùng để kiểm tra giao diện trang chi tiết tin tức. Khi kết nối API thật, phần này được thay bằng nội dung biên tập trên CMS.</p>
<p>&nbsp;</p>
<p><strong>1. PHÚC LỢI TÂN THỦ – VÀO GAME LÀ CÓ QUÀ</strong></p>
<p>Ngay khi đăng nhập, Chúa Công sẽ nhận toàn bộ phần thưởng đăng ký trước mà không cần thực hiện thêm bất kỳ thao tác nào.</p>
<p>Trong 7 ngày đầu:</p>
<ul>
  <li>Nhận Quan Vũ</li>
  <li>Sở hữu Lữ Bố</li>
  <li>Tự chọn 1 võ tướng SSR</li>
</ul>
<p>Đội hình cơ bản được thiết lập ngay từ đầu, giúp Chúa Công dễ dàng làm quen với chiến trường.</p>
<p>&nbsp;</p>
<p><strong>2. SỰ KIỆN ĐUA TOP – TRANH TÀI CAO THẤP</strong></p>
<p>Chuỗi sự kiện đua top lực chiến, đua top bang hội diễn ra xuyên suốt tuần đầu khai mở với phần thưởng giá trị dành cho các Chúa Công dẫn đầu.</p>
<p>Chi tiết xem tại <a href="/tin-tuc">trang tin tức</a>.</p>
<p>&nbsp;</p>
<p><strong>3. LƯU Ý</strong></p>
<ul>
  <li>Phần thưởng được gửi qua thư trong game.</li>
  <li>Mỗi tài khoản chỉ nhận một lần.</li>
</ul>
<p>Chúc Chúa Công chinh chiến vui vẻ!</p>
`.trim();
}
