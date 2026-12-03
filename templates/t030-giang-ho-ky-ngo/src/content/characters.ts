/**
 * CONTENT/CHARACTERS — dữ liệu tĩnh của section "Giang Hồ Danh Tướng".
 *
 * Mỗi nhân vật có một thư mục asset riêng:
 *   public/assets/images/home/characters/character-0N/
 *     art.jpg       ảnh nền toàn section (desktop)
 *     art--mb.jpg   ảnh nền toàn section (mobile)
 *     faction.png   ảnh chữ danh hiệu / phe
 *     name.png      ảnh chữ tên nhân vật
 *     thumb.png     ảnh nút chọn nhân vật
 * Thêm nhân vật = thêm thư mục asset + thêm một phần tử vào mảng CHARACTERS.
 */
export interface Character {
  /** Mã định danh, trùng tên thư mục asset. */
  id: string;
  /** Tên để làm alt text. */
  name: string;
  description: string;
  images: {
    art: string;
    artMobile: string;
    faction: string;
    name: string;
    thumb: string;
  };
}

const CHARACTER_DIR = "/assets/images/home/characters";

function defineCharacter(
  id: string,
  name: string,
  description: string,
): Character {
  const dir = `${CHARACTER_DIR}/${id}`;
  return {
    id,
    name,
    description,
    images: {
      art: `${dir}/art.jpg`,
      artMobile: `${dir}/art--mb.jpg`,
      faction: `${dir}/faction.png`,
      name: `${dir}/name.png`,
      thumb: `${dir}/thumb.png`,
    },
  };
}

export const CHARACTERS: Character[] = [
  defineCharacter(
    "character-01",
    "Viên Thiên Cang",
    "Viên Thiên Cang là thủ lĩnh thần bí của Bất Lương Nhân, người đứng sau vô số bí mật và mưu kế suốt nhiều năm. Với trí tuệ thâm sâu cùng thực lực khó lường, ông âm thầm thao túng cục diện giang hồ để bảo vệ vận mệnh Đại Đường.",
  ),
  defineCharacter(
    "character-02",
    "Lý Tinh Vân",
    "Lý Tinh Vân là hậu duệ hoàng tộc Đại Đường, từ nhỏ lưu lạc giang hồ và được nuôi dạy bởi Dương Thúc Tử. Mang thân phận bí ẩn cùng võ công thâm hậu, bước vào giang hồ đầy âm mưu để tìm lại vận mệnh và khôi phục danh nghĩa hoàng tộc.",
  ),
  defineCharacter(
    "character-03",
    "Cơ Như Tuyết",
    "Cơ Như Tuyết là nữ sát thủ xuất thân từ Huyễn Âm Phường, lạnh lùng và quyết đoán. Tuy mang thân phận thích khách, nàng lại có trái tim nghĩa khí, luôn đồng hành và bảo vệ Lý Tinh Vân giữa chốn giang hồ đầy âm mưu.",
  ),
  defineCharacter(
    "character-04",
    "Xi Mộng",
    "Xi Mộng là Thánh nữ Miêu Cương, tinh thông cổ thuật và độc công. Tính cách hoạt bát, tinh nghịch nhưng lại sở hữu thực lực đáng gờm, nàng bước vào giang hồ để tìm cha và viết nên hành trình của riêng mình.",
  ),
  defineCharacter(
    "character-05",
    "Lý Tự Nguyên",
    "Lý Tự Nguyên là nghĩa tử của Tấn Vương, kẻ đầy tham vọng và mưu lược. Ẩn sau vẻ ngoài điềm tĩnh là một dã tâm lớn, luôn sẵn sàng tính kế để đoạt lấy quyền lực và thao túng cục diện thiên hạ.",
  ),
  defineCharacter(
    "character-06",
    "Lý Tinh Vân – Ám Tinh",
    "Lý Tinh Vân – Ám Tinh là hình thái thức tỉnh của Lý Tinh Vân, hiện thân của sức mạnh và khí chất lạnh lẽo của kẻ bước ra từ bóng đêm giang hồ. Sự trưởng thành qua vô số âm mưu và sinh tử khiến hắn trở nên trầm tĩnh, bá khí và nguy hiểm hơn bao giờ hết.",
  ),
];
