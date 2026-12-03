/**
 * CONTENT/CHARACTERS — dữ liệu tĩnh của section "Giới Thiệu Tướng" (CharactersSection).
 *
 * Tướng được chia theo PHE (nhóm). Mỗi phe có một thư mục asset:
 *   public/assets/images/home/characters/{phe}/
 *     faction.png                    nút chọn phe
 *     character-0N/art.png           ảnh tướng (desktop, khung 1920)
 *     character-0N/art--mb.png       ảnh tướng (mobile, khung 768)
 * Thêm tướng = thêm thư mục `character-0N` (2 file ảnh) + thêm tên tướng vào mảng của phe.
 * Thứ tự phe và thứ tự tướng dưới đây là thứ tự hiển thị (giữ theo bản gốc).
 */
export interface CharacterArt {
  /** Tên tướng (slug), dùng làm alt text. */
  slug: string;
  artPc: string;
  artMobile: string;
}

export interface CharacterGroup {
  /** Mã phe, trùng tên thư mục asset. */
  id: string;
  /** Tên phe (alt text). */
  name: string;
  icon: string;
  characters: CharacterArt[];
}

const CHARACTER_DIR = "/assets/images/home/characters";

function defineGroup(id: string, name: string, characterSlugs: string[]): CharacterGroup {
  const dir = `${CHARACTER_DIR}/${id}`;
  return {
    id,
    name,
    icon: `${dir}/faction.png`,
    characters: characterSlugs.map((slug, index) => {
      const characterDir = `${dir}/character-0${index + 1}`;
      return {
        slug,
        artPc: `${characterDir}/art.png`,
        artMobile: `${characterDir}/art--mb.png`,
      };
    }),
  };
}

export const CHARACTER_GROUPS: CharacterGroup[] = [
  defineGroup("nguy", "Ngụy", [
    "chan-co",
    "quach-gia",
    "tan-hien-anh",
    "tao-nhan",
    "truong-lieu",
  ]),
  defineGroup("thuc", "Thục", [
    "gia-cat-luong",
    "hoang-nguyet-anh",
    "quan-vu",
    "trieu-van",
    "truong-phi",
  ]),
  defineGroup("ngo", "Ngô", [
    "chu-du",
    "hoang-cai",
    "thai-tu-su",
    "ton-sach",
    "ton-thuong-huong",
  ]),
  defineGroup("than", "Thần", [
    "dieu-thuyen",
    "hoa-da",
    "ma-sieu",
    "quan-vu",
    "thai-van-co",
    "vien-thieu",
  ]),
  defineGroup("ma", "Ma", [
    "lu-bo",
    "lu-linh-khoi",
    "tu-ma-y",
    "dien-vi",
    "chuc-dung",
  ]),
];
