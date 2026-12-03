/**
 * CONTENT/CHARACTERS — dữ liệu tĩnh của section giới thiệu tướng (CharactersSection).
 *
 * Mỗi nhân vật có một thư mục asset riêng:
 *   public/assets/images/home/characters/character-0N/
 *     art.webp          ảnh nhân vật lớn
 *     name.webp         ảnh chữ tên / danh hiệu
 *     info.webp         ảnh chữ mô tả
 *     thumb.webp        ảnh nút chọn nhân vật
 * Thêm nhân vật = thêm thư mục asset + thêm một phần tử vào mảng CHARACTERS.
 */
export interface Character {
  /** Mã định danh, trùng tên thư mục asset. */
  id: string;
  /** Tên để làm alt text (bản gốc: tên thư mục). */
  name: string;
  /**
   * Class canh vị trí ảnh nhân vật trong slide (mỗi ảnh có khổ khác nhau nên
   * bản gốc chỉnh riêng từng nhân vật).
   */
  artPositionClass: string;
  images: {
    art: string;
    name: string;
    info: string;
    thumb: string;
  };
}

const CHARACTER_DIR = "/assets/images/home/characters";

function defineCharacter(
  id: string,
  name: string,
  artPositionClass: string,
): Character {
  const dir = `${CHARACTER_DIR}/${id}`;
  return {
    id,
    name,
    artPositionClass,
    images: {
      art: `${dir}/art.webp`,
      name: `${dir}/name.webp`,
      info: `${dir}/info.webp`,
      thumb: `${dir}/thumb.webp`,
    },
  };
}

/** Vị trí mặc định của ảnh nhân vật: sát phải, mobile phóng 110% và đẩy xuống 10%. */
const DEFAULT_ART_POSITION = "right-0 mb:mt-[10%] mb:scale-110";

export const CHARACTERS: Character[] = [
  defineCharacter(
    "character-01",
    "Tào Tháo",
    "right-[-5%] mb:mt-[10%] mb:scale-140 pc:right-0",
  ),
  defineCharacter("character-02", "Lưu Bị", `${DEFAULT_ART_POSITION} pc:right-[4%]`),
  defineCharacter("character-03", "Tôn Quyền", `${DEFAULT_ART_POSITION} pc:right-[10%]`),
  defineCharacter("character-04", "Lữ Bố", `${DEFAULT_ART_POSITION} pc:right-[4%]`),
  defineCharacter("character-05", "Mã Siêu", `${DEFAULT_ART_POSITION} pc:right-[4%]`),
];
