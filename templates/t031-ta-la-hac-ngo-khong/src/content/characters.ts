/**
 * CONTENT/CHARACTERS — dữ liệu tĩnh của section "Môn phái" (mỗi môn phái là một nhân vật).
 *
 * Mỗi nhân vật có một thư mục asset riêng:
 *   public/assets/images/home/characters/character-0N/
 *     art.webp        ảnh nhân vật (desktop)
 *     art--mb.webp    ảnh nhân vật (mobile)
 *     name.webp       ảnh chữ tên môn phái
 *     skill.webp      ảnh danh sách kỹ năng (desktop)
 *     skill--mb.webp  ảnh danh sách kỹ năng (mobile)
 *     info.webp       ảnh biểu đồ chỉ số
 *     thumb.webp      ảnh nút chọn nhân vật
 * Thêm nhân vật = thêm thư mục asset + thêm một phần tử vào mảng CHARACTERS.
 */
export interface Character {
  /** Mã định danh, trùng tên thư mục asset. */
  id: string;
  /** Tên để làm alt text. */
  name: string;
  images: {
    art: string;
    artMobile: string;
    name: string;
    skill: string;
    skillMobile: string;
    info: string;
    thumb: string;
  };
}

const CHARACTER_DIR = "/assets/images/home/characters";

function defineCharacter(id: string, name: string): Character {
  const dir = `${CHARACTER_DIR}/${id}`;
  return {
    id,
    name,
    images: {
      art: `${dir}/art.webp`,
      artMobile: `${dir}/art--mb.webp`,
      name: `${dir}/name.webp`,
      skill: `${dir}/skill.webp`,
      skillMobile: `${dir}/skill--mb.webp`,
      info: `${dir}/info.webp`,
      thumb: `${dir}/thumb.webp`,
    },
  };
}

export const CHARACTERS: Character[] = [
  defineCharacter("character-01", "Hoa Quả Sơn"),
  defineCharacter("character-02", "Long Cung"),
  defineCharacter("character-03", "Vạn Yêu"),
  defineCharacter("character-04", "Thiên Cung"),
];
