/**
 * CONTENT/CHARACTERS — dữ liệu tĩnh của section nhân vật (9 môn phái).
 * Bản gốc: object `no` trong bundle home-*.js + các nút `.selector-btn` trong Index.cshtml.
 *
 * Mỗi nhân vật có một thư mục asset riêng:
 *   public/assets/images/home/characters/character-0N/
 *     art.png         ảnh nhân vật lớn
 *     skill.png       ảnh bảng kỹ năng
 *     info.png        ảnh chỉ số (công / thủ / hỗ trợ...)
 *     thumb.png       ảnh nút chọn nhân vật
 *
 * Video của từng nhân vật KHÔNG nằm ở đây: lấy từ API config `CHARACTER_VIDEO`
 * (danh sách ID YouTube theo đúng thứ tự mảng CHARACTERS).
 * Thêm nhân vật = thêm thư mục asset + thêm một phần tử vào mảng CHARACTERS.
 */
export interface Character {
  /** Mã định danh, trùng tên thư mục asset. */
  id: string;
  /** Tên môn phái hiển thị bằng font thư pháp. */
  name: string;
  /** Cốt truyện. */
  story: string;
  images: {
    art: string;
    skill: string;
    info: string;
    thumb: string;
  };
}

const CHARACTER_DIR = "/assets/images/home/characters";

function defineCharacter(id: string, name: string, story: string): Character {
  const dir = `${CHARACTER_DIR}/${id}`;
  return {
    id,
    name,
    story,
    images: {
      art: `${dir}/art.png`,
      skill: `${dir}/skill.png`,
      info: `${dir}/info.png`,
      thumb: `${dir}/thumb.png`,
    },
  };
}

export const CHARACTERS: Character[] = [
  defineCharacter(
    "character-01",
    "Thần Uy",
    "Khi Ma Giáo lũng loạn Thời Không, Dương Tiễn đã giương cao Tam Tiên Thương triệu hồi những chiến thần sử dụng Thương tài ba nhất mọi thời đại như Dương Gia Tướng, Triệu Vân, Mã Siêu, Trương Phi...tạo thành phái Thần Uy - kẻ dùng Thương định lại trật tự Thời Không.",
  ),
  defineCharacter(
    "character-02",
    "Quan Sơn",
    "Quan Sơn là những xạ thủ tối thượng, kết tinh tinh hoa cung thuật của nước Đại Lý, ám khí của Đường Môn và từ những bậc thầy hỏa khí thời Tam Quốc như Gia Cát Lượng, Chu Du. Không cần xông lên trước, kiểm soát tất cả từ phía sau, hạ gục mục tiêu trước khi kẻ đó nhìn thấy.",
  ),
  defineCharacter(
    "character-03",
    "Vô Phong",
    "Một nhánh Nga Mi xuyên không về thời Quách Tĩnh - Hoàng Dung, muốn đưa sư tổ Quách Tương sở hữu Đồ Long Đao thay vì Ỷ Thiên Kiếm. Trên hành trình ấy, họ lĩnh hội Lưỡng Nghi Đao Pháp của Hoa Sơn, Khoái Đao của Điền Bá Quang, và cả đao pháp của Quan Vũ thời Tam Quốc, tạo nên phái Vô Phong - những nữ thần dùng đao bá đạo nhất Thời Không.",
  ),
  defineCharacter(
    "character-04",
    "Thiên Đạo",
    "Ma Giáo bóp méo thiên mệnh, những kẻ mang thiên ý không thể khoanh tay đứng nhìn. Đạo Giáo cổ xưa (Thái Thượng Lão Quân, Khương Tử Nha) đã tập hợp Toàn Chân Giáo (võ đạo song toàn) và các Thiên Sư (đạo sĩ trừ yêu) hợp nhất sức mạnh để tạo thành môn phái có thể viết lại vận mệnh – Thiên Đạo.",
  ),
  defineCharacter(
    "character-05",
    "Long Tường",
    "Khi Ma Giáo thao túng Thời Không, chiến trường cổ đại bị xé toạc. Hậu Nghệ đã đứng ra tập hợp những chiến thần xạ thuật từ nhiều dòng thời gian như Quách Tĩnh (Anh Hùng Xạ Điêu), Hoàng Trung (Tam Quốc)...., hợp nhất tinh hoa của họ để tạo nên Long Tường. Một mũi tên có thể thay đổi vận mệnh của thế giới.",
  ),
  defineCharacter(
    "character-06",
    "Quỳnh Hoa",
    "Khi Ma Giáo phá vỡ Thời Không, Nga Mi và Đường Môn – hai thế lực đối lập, một chính một tà– buộc phải kết hợp để sinh tồn. Những kiếm khách thanh tao của Nga Mi cùng với những bậc thầy ám khí của Đường Môn đã lập nên Quỳnh Hoa, biến mỗi cánh hoa thành một lưỡi kiếm sắc bén.",
  ),
  defineCharacter(
    "character-07",
    "Võ Tôn",
    "Khi Ma Giáo phá vỡ Thời Không, những cao thủ Cái Bang và Thiếu Lâm bị cuốn vào vòng xoáy hỗn loạn, buộc phải dung hợp võ học để sinh tồn. Từ những chiến binh mạnh mẽ nhất của hai thế lực này, Võ Tôn đã ra đời, mang theo trượng pháp bất bại, nội công cương mãnh, mỗi cú vung trượng có thể chấn động cả thiên địa",
  ),
  defineCharacter(
    "character-08",
    "Vân Ảnh",
    "Thời Không bị phá vỡ, hậu duệ của Nhật Nguyệt Thần Giáo trong hành trình lang bạt đã gặp gỡ những tử thần Shinigami, dung hợp sát thuật của nhân loại với bản năng săn đuổi linh hồn. Từ đó thiên hạ xuất hiện Vân Ảnh - những kẻ bước đi giữa lằn ranh sống chết.",
  ),
  defineCharacter(
    "character-09",
    "Ngọc Hư",
    "Truyền nhân kiếm đạo tối thượng, kết tinh từ Võ Đang, Côn Lôn và Tiêu Dao. Khi Thời Không rạn nứt, họ bước ra khỏi truyền thuyết, mang theo những thanh kiếm không còn thuộc về một thời đại nào. Một kiếm vung lên có thể khuynh đảo vạn thế.",
  ),
];
