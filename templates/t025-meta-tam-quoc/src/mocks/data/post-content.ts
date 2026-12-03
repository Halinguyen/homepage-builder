/**
 * MOCK DATA — nội dung HTML của bài viết (trường `content`).
 *
 * API thật trả HTML do CKEditor sinh ra: <p>, <strong>, <figure class="image">,
 * <ul>, <table>... Mock dùng chung một mẫu cho mọi bài, chỉ thay tiêu đề.
 */
export function buildMockPostContent(title: string): string {
  return `
<p style="text-align:center;"><strong>${title.toUpperCase()}</strong></p>
<p><br>&nbsp;</p>
<p style="text-align:justify;"><strong>Đây là nội dung mẫu (mock) dùng để kiểm tra giao diện trang chi tiết tin tức. Khi kết nối API thật, phần này được thay bằng nội dung biên tập trên CMS.</strong></p>
<p><br>&nbsp;</p>
<p style="text-align:justify;">Các fan Tam Quốc đã có thể bắt đầu hành trình khám phá và chinh phục thế giới đầy hỗn loạn của Mê Ta Tam Quốc.</p>
<p style="text-align:justify;">&nbsp;</p>
<figure class="image"><img src="/assets/mock/posts/post-cover-01.jpg" alt="${title}"></figure>
<p style="text-align:justify;">&nbsp;</p>
<p style="text-align:justify;"><strong>1. Quà tân thủ</strong></p>
<ul>
  <li>Đăng nhập 7 ngày nhận tướng đỏ.</li>
  <li>Nhận ngay 1000 lượt quay tướng.</li>
  <li>Tặng VIP cho mọi tài khoản mới.</li>
</ul>
<p style="text-align:justify;">&nbsp;</p>
<p style="text-align:justify;"><strong>2. Bảng phần thưởng đua top</strong></p>
<table>
  <thead><tr><th>Hạng</th><th>Phần thưởng</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Tướng thần thoại + 5000 kim cương</td></tr>
    <tr><td>2 - 3</td><td>Tướng đỏ + 3000 kim cương</td></tr>
    <tr><td>4 - 10</td><td>2000 kim cương</td></tr>
  </tbody>
</table>
<p style="text-align:justify;">&nbsp;</p>
<p style="text-align:justify;">Chi tiết xem tại <a href="/tin-tuc">trang tin tức</a>. Chúc Chủ Công chinh chiến vui vẻ!</p>
`.trim();
}
