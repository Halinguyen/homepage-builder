/**
 * MOCK DATA — nội dung HTML của bài viết (trường `content`).
 *
 * API thật trả HTML do CKEditor 5 sinh ra: <p>, <strong>, <figure class="image">...
 * - Bài "cách chơi" (4 nút trên giao diện mobile, xem `playStyle.postSlug` trong
 *   src/content/characters.ts) có nội dung mẫu riêng ở `PLAY_STYLE_GUIDES`.
 * - Các bài còn lại dùng chung một mẫu, chỉ thay tiêu đề.
 */

const MOCK_IMAGE = "/assets/mock/posts/post-cover-01.jpg";

interface PlayStyleGuide {
  /** Đoạn giới thiệu cách chơi. */
  intro: string;
  /** Các mục nội dung ngắn (mỗi mục một dòng). */
  highlights: string[];
}

/** Nội dung mẫu cho 4 bài cách chơi; khoá là slug bài viết. */
const PLAY_STYLE_GUIDES: Record<string, PlayStyleGuide> = {
  "cach-choi-me-dua-top": {
    intro:
      "Mê Đua Top dành cho tiên hữu thích chinh phục bảng xếp hạng: đầu tư nhân vật, trang bị và vật phẩm để vươn lên những vị trí cao nhất trong server.",
    highlights: [
      "Đua Top Ngày 1: Cấp Độ",
      "Đua Top Ngày 2: Tọa Kỵ",
      "Đua Top Ngày 3: Linh Thú",
      "Đua Top Ngày 7: Tiêu Phí",
    ],
  },
  "cach-choi-cuong-pk": {
    intro:
      "Cuồng PK dành cho tiên hữu mê giao đấu: tham gia chiến trường, đấu trường liên server và truy sát đối thủ để nhận danh hiệu riêng.",
    highlights: [
      "Chiến trường liên server mở theo khung giờ cố định.",
      "Hạ gục đối thủ để tích điểm công trạng.",
      "Đổi điểm công trạng lấy trang bị và danh hiệu.",
    ],
  },
  "cach-choi-thich-an-nhan": {
    intro:
      "Thích An Nhàn dành cho tiên hữu muốn chơi thong thả: treo máy, làm nhiệm vụ hằng ngày, nuôi linh thú và thu thập vật phẩm theo nhịp riêng.",
    highlights: [
      "Nhiệm vụ hằng ngày hoàn thành nhanh, nhận thưởng đều đặn.",
      "Treo máy tự động nhận kinh nghiệm và tài nguyên.",
      "Nuôi linh thú và trang trí động phủ.",
    ],
  },
  "cach-choi-fashionista": {
    intro:
      "Fashionista dành cho tiên hữu yêu cái đẹp: sưu tầm thời trang, phối đồ và khoe phong cách cùng bạn bè trong server.",
    highlights: [
      "Sưu tầm bộ thời trang theo mùa và sự kiện.",
      "Phối đồ, nhuộm màu và lưu bộ trang phục yêu thích.",
      "Tham gia thi thời trang để nhận quà giới hạn.",
    ],
  },
};

/** Nội dung của một bài "cách chơi": tiêu đề, giới thiệu, ảnh và danh sách mục. */
function buildPlayStyleContent(title: string, guide: PlayStyleGuide): string {
  const items = guide.highlights.map((text) => `<p>- ${text}</p>`).join("\n");
  return `
<p style="text-align:center;"><strong>${title}</strong></p>
<p>${guide.intro}</p>
${items}
<figure class="image image_resized" style="width:100%;"><img src="${MOCK_IMAGE}" alt="${title}"></figure>
<p>Chúc các tiên hữu chơi game vui vẻ!</p>
`.trim();
}

/** Nội dung mẫu chung cho các bài tin tức / hướng dẫn / đặc quyền. */
function buildGenericContent(title: string): string {
  return `
<p style="text-align:center;"><strong>${title}</strong></p>
<p>Đây là nội dung mẫu (mock) dùng để kiểm tra giao diện trang chi tiết tin tức. Khi kết nối API thật, phần này được thay bằng nội dung biên tập trên CMS.</p>
<figure class="image image_resized" style="width:100%;"><img src="${MOCK_IMAGE}" alt="${title}"></figure>
<p><span style="color:rgb(8,8,9);">►</span><strong>Thời gian diễn ra:</strong> Từ 15/10/2025 - 23h59 ngày 21/10/2025.</p>
<p><span style="color:rgb(8,8,9);">►</span><strong>Đối tượng và phạm vi áp dụng:</strong></p>
<p>- Đối tượng: toàn bộ tiên hữu đang tham gia Thần Ma Ảo Hoá.</p>
<p>- Phạm vi: tất cả máy chủ.</p>
<p><span style="color:rgb(8,8,9);">►</span><strong>Nội dung:</strong></p>
<ul>
  <li>Đăng nhập mỗi ngày nhận quà tích luỹ.</li>
  <li>Hoàn thành nhiệm vụ sự kiện để đổi vật phẩm giới hạn.</li>
  <li>Đua top lực chiến nhận danh hiệu độc quyền.</li>
</ul>
<p>Chi tiết xem tại <a href="/bang-xep-hang">bảng xếp hạng</a>.</p>
<p>Chúc các tiên hữu chơi game vui vẻ!</p>
`.trim();
}

export function buildMockPostContent(title: string, slug: string): string {
  const guide = PLAY_STYLE_GUIDES[slug];
  return guide ? buildPlayStyleContent(title, guide) : buildGenericContent(title);
}
