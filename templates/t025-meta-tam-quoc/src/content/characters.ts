/**
 * CONTENT/CHARACTERS — dữ liệu tĩnh của section "MêTa Tướng"
 * (bản gốc: mảng `charData` trong wwwroot/Home/assets/page.js).
 *
 * Mỗi tướng có một thư mục asset riêng:
 *   public/assets/images/home/characters/character-0N/
 *     art.jpg        ảnh tướng lớn bên trái (desktop)
 *     art--mb.jpg    ảnh tướng (mobile)
 *     name.png       ảnh chữ tên tướng
 *     anim.gif       ảnh động kỹ năng (desktop)
 *     anim--mb.gif   ảnh động kỹ năng (mobile)
 *     thumb.png      ảnh nút chọn tướng
 * Thêm tướng = thêm thư mục asset + thêm một phần tử vào mảng CHARACTERS.
 */
export interface Character {
  /** Mã định danh, trùng tên thư mục asset. */
  id: string;
  /** Tên để làm alt text. */
  name: string;
  description: string;
  /** Màu chữ mô tả, mỗi tướng một màu theo tông ảnh. */
  descriptionColor: string;
  images: {
    art: string;
    artMobile: string;
    name: string;
    anim: string;
    animMobile: string;
    thumb: string;
  };
}

const CHARACTER_DIR = "/assets/images/home/characters";

function defineCharacter(
  id: string,
  name: string,
  descriptionColor: string,
  description: string,
): Character {
  const dir = `${CHARACTER_DIR}/${id}`;
  return {
    id,
    name,
    description,
    descriptionColor,
    images: {
      art: `${dir}/art.jpg`,
      artMobile: `${dir}/art--mb.jpg`,
      name: `${dir}/name.png`,
      anim: `${dir}/anim.gif`,
      animMobile: `${dir}/anim--mb.gif`,
      thumb: `${dir}/thumb.png`,
    },
  };
}

export const CHARACTERS: Character[] = [
  defineCharacter(
    "character-01",
    "Ngộ Không",
    "#434343",
    "Từ một thế giới khác, Ngộ Không xuyên qua cổng thời không lao thẳng vào Tam Quốc hỗn loạn. Với gậy như ý trên tay, hắn không màng chính tà, quậy tung trời đất, tuyên chiến với cả cả thần thánh lẫn hạ tướng. Ai xứng đáng làm đối thủ của hắn?",
  ),
  defineCharacter(
    "character-02",
    "Quan Vũ",
    "#105801",
    "Một trong các danh tướng nổi tiếng nhất thời Tam Quốc. Thanh Long Đao trong tay Quan Vũ sở hữu linh khí thần bí, có thể xuyên qua hồn phách đối phương, trấn áp tà ma và cả thần quỷ. ",
  ),
  defineCharacter(
    "character-03",
    "Tư Mã Ý",
    "#014558",
    "Thiên tài mưu lược thời Tam Quốc. Truyền thuyết kể rằng, Tư Mã Ý có thể thao túng bóng tối, gieo rắc mộng ác và sai khiến quỷ thần trong chiến trận, khiến cả Tam Quốc phải khiếp sợ.",
  ),
  defineCharacter(
    "character-04",
    "Tôn Quyền",
    "#580101",
    "Vị chúa tể của Giang Đông, luôn đặt tinh thần gia tộc và đồng đội lên hàng đầu. Quyền uy vô biên kết hợp tinh thần chiến binh kiên cường khiến kẻ thù phải khiếp sợ mỗi khi nghe danh.",
  ),
  defineCharacter(
    "character-05",
    "Bàng Thống",
    "#ffed8a",
    "Thiên tài mưu lược với trí tuệ vượt xa người thường. Sở hữu kiến thức huyền bí từ những cuộn sách cổ đầy phép thuật và bí ẩn, những kế hoạch thần sầu của Bàng Thống khiến kẻ địch phải rối loạn, không thể đối phó.",
  ),
  defineCharacter(
    "character-06",
    "Lữ Bố",
    "#6c0572",
    "Lữ Bố không chỉ là chiến thần Tam Quốc mà còn là hiện thân của bóng tối. Hắn chính là cơn ác mộng sống động, là ngọn lửa không thể dập tắt giữa thế giới hỗn loạn này.",
  ),
];
