/**
 * MOCK DATA — nội dung HTML của bài viết (trường `content`).
 *
 * API thật trả HTML do trình soạn thảo của CMS sinh ra: <p>, <strong>, <ul>, <img>, <table>...
 * Mock dùng chung một mẫu cho mọi bài, chỉ thay tiêu đề.
 */
export function buildMockPostContent(title: string): string {
  return `
<p><strong>${title}</strong></p>
<p>Tiên hữu thân mến,</p>
<p>Đây là nội dung mẫu (mock) dùng để kiểm tra giao diện trang chi tiết tin tức. Khi kết nối API thật, phần này được thay bằng nội dung biên tập trên CMS.</p>
<p><img src="/assets/mock/slides/slide-01.jpg" alt="${title}"></p>
<p><strong>1. Thời gian</strong></p>
<p>Sự kiện diễn ra trong 7 ngày kể từ khi máy chủ khai mở.</p>
<p><strong>2. Phần thưởng</strong></p>
<table>
  <thead>
    <tr><th>Hạng</th><th>Phần thưởng</th><th>Số lượng</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td>Rương Thần Khí</td><td>1</td></tr>
    <tr><td>2 - 3</td><td>Rương Tiên Khí</td><td>1</td></tr>
    <tr><td>4 - 10</td><td>Linh Thạch</td><td>5.000</td></tr>
  </tbody>
</table>
<p><strong>3. Lưu ý</strong></p>
<ul>
  <li>Phần thưởng được gửi qua thư trong game.</li>
  <li>Mỗi nhân vật chỉ nhận một lần.</li>
</ul>
<p>Xem thêm tin khác tại <a href="/tin-tuc">trang tin tức</a>.</p>
<p>Chúc tiên hữu có những phút giây vui vẻ cùng Thời Không Chi Mộng!</p>
`.trim();
}
