/**
 * MOCK DATA — nội dung HTML của bài viết (trường `content`).
 *
 * API thật trả HTML do CKEditor 5 sinh ra: <h2>, <h4>, <p style>, <span class="text-big">, <img>...
 * Mock dùng chung một mẫu cho mọi bài, chỉ thay tiêu đề.
 */
export function buildMockPostContent(title: string): string {
  return `
<h2 style="text-align:center;"><strong>${title.toUpperCase()}</strong></h2>
<p style="text-align:center;"><img src="/assets/mock/posts/post-cover-01.jpg" alt="${title}"></p>
<p style="text-align:justify;"><span class="text-big">Thiên Mệnh Nhân thân mến,&nbsp;</span></p>
<p style="text-align:justify;"><span class="text-big">Đây là nội dung mẫu (mock) dùng để kiểm tra giao diện trang chi tiết tin tức. Khi kết nối API thật, phần này được thay bằng nội dung biên tập trên CMS.</span></p>
<p style="text-align:center;">&nbsp;</p>
<h4 style="text-align:justify;"><span class="text-big"><strong>Thời Gian:&nbsp;</strong></span></h4>
<p style="text-align:justify;">Từ sau bảo trì đến hết tuần đầu khai mở máy chủ.</p>
<p style="text-align:justify;">&nbsp;</p>
<h4 style="text-align:justify;"><span class="text-big"><strong>Nội Dung:&nbsp;</strong></span></h4>
<ul>
  <li>Đua top chiến lực liên máy chủ, nhận thưởng theo thứ hạng.</li>
  <li>Phần thưởng được gửi qua thư trong game.</li>
  <li>Mỗi nhân vật chỉ nhận một lần.</li>
</ul>
<p style="text-align:justify;">Chi tiết xem tại <a href="/tin-tuc#section-news-list">trang tin tức</a>.</p>
<p style="text-align:justify;">Chúc Thiên Mệnh Nhân có những giây phút vui vẻ!</p>
`.trim();
}
