/**
 * CONTENT/CHARACTERS — dữ liệu tĩnh của section "nhân vật" ở trang chủ
 * (bản gốc: `dataMainSlide` và `dataOb` trong `src/utils/constants.ts`).
 *
 * Section này hiển thị HAI nội dung khác nhau cho cùng 4 nhân vật:
 *   - Desktop: giới thiệu nhân vật (mô tả + 4 kỹ năng + video)   -> `description`, `skills`
 *   - Mobile : giới thiệu "cách chơi" gắn với nhân vật đó        -> `playStyle`
 *
 * Mỗi nhân vật có một thư mục asset riêng:
 *   public/assets/images/home/characters/character-0N/
 *     thumb.png, thumb-active.png  nút chọn nhân vật (thường / đang chọn)
 *     name.png                     ảnh chữ tên nhân vật (desktop)
 *     art.png, art--mb.png         ảnh nhân vật (desktop / mobile)
 *     skill-1..4.png               icon kỹ năng
 *     info--mb.png                 ảnh chữ tên cách chơi (mobile)
 *     btn-playstyle--mb.png        nút "xem chi tiết" cách chơi (mobile)
 *   public/assets/videos/characters-skill-0N--pc.mp4  video kỹ năng (desktop)
 *
 * Các chuỗi mô tả là HTML tĩnh do đội nội dung soạn (có <li>, <span>, <br />),
 * được chèn nguyên văn; KHÔNG đưa dữ liệu người dùng nhập vào các trường này.
 * Thêm nhân vật = thêm thư mục asset + thêm một phần tử vào mảng CHARACTERS.
 */

export interface CharacterSkill {
  /** Ảnh icon kỹ năng. */
  icon: string;
  title: string;
  /** Mô tả kỹ năng (HTML tĩnh, có <br />). */
  descriptionHtml: string;
}

export interface CharacterPlayStyle {
  /** Tên cách chơi (alt text). */
  name: string;
  /** Ảnh chữ tên cách chơi. */
  nameImage: string;
  /** Mô tả cách chơi (HTML tĩnh: một thẻ <li>). */
  descriptionHtml: string;
  /** Ảnh nút xem chi tiết. */
  buttonImage: string;
  /** Slug bài viết chi tiết về cách chơi (trang /tin-tuc/{slug}). */
  postSlug: string;
}

export interface Character {
  /** Mã định danh, trùng tên thư mục asset. */
  id: string;
  /** Tên nhân vật (alt text). */
  name: string;
  images: {
    thumb: string;
    thumbActive: string;
    name: string;
    art: string;
    artMobile: string;
  };
  /** Video kỹ năng phát ở nền (desktop). */
  video: string;
  /** Mô tả nhân vật trên desktop (HTML tĩnh: các thẻ <li>). */
  descriptionHtml: string;
  skills: CharacterSkill[];
  playStyle: CharacterPlayStyle;
}

const CHARACTER_DIR = "/assets/images/home/characters";
const VIDEO_DIR = "/assets/videos";

interface CharacterSeed {
  name: string;
  descriptionHtml: string;
  skills: Array<{ title: string; descriptionHtml: string }>;
  playStyle: { name: string; descriptionHtml: string; postSlug: string };
}

function defineCharacter(order: number, seed: CharacterSeed): Character {
  const id = `character-0${order}`;
  const dir = `${CHARACTER_DIR}/${id}`;
  return {
    id,
    name: seed.name,
    images: {
      thumb: `${dir}/thumb.png`,
      thumbActive: `${dir}/thumb-active.png`,
      name: `${dir}/name.png`,
      art: `${dir}/art.png`,
      artMobile: `${dir}/art--mb.png`,
    },
    video: `${VIDEO_DIR}/characters-skill-0${order}--pc.mp4`,
    descriptionHtml: seed.descriptionHtml,
    skills: seed.skills.map((skill, index) => ({
      icon: `${dir}/skill-${index + 1}.png`,
      ...skill,
    })),
    playStyle: {
      ...seed.playStyle,
      nameImage: `${dir}/info--mb.png`,
      buttonImage: `${dir}/btn-playstyle--mb.png`,
    },
  };
}

export const CHARACTERS: Character[] = [
  defineCharacter(1, {
    name: "Long Diễm",
    descriptionHtml:
      "<li><span>Vũ khí: </span>Trường Thương</li> <li><span>Mô tả: </span>Nam nhân vật tiên hiệp cầm thương, với sự tự <br /> tin và uy dũng. Biệt danh Thương Xuất Càn Khôn <br /> Động thể hiện khả năng tung ra những cú đâm mạnh <br /> mẽ làm rung chuyển trời đất. Di chuyển nhanh nhẹn, <br /> mỗi đòn tấn công đều chí mạng và không để lại cơ <br /> hội cho đối thủ. Trong thế giới thần ma là biểu tượng <br /> của sức mạnh và kiên định.</li>",
    skills: [
      {
        title: "Kỹ năng 1: Thương Xuất Như Long",
        descriptionHtml:
          "Thương xuất như long, thiên quân diệc vãng <br /> Lao về phía trước, gây sát thương lên 3 mục tiêu trong phạm vi hình <br /> chữ nhật dọc theo đường đi, thời gian hồi chiêu 4 giây",
      },
      {
        title: "Kỹ năng 2: Giao Long Chấn Hải",
        descriptionHtml:
          "Long thương phá thiên, liệt diệm chước địa <br /> Nhảy về phía trước, gây sát thương lên 3 mục tiêu trong phạm <br /> vi hình tròn tại điểm rơi, thời gian hồi chiêu 6 giây ",
      },
      {
        title: "Kỹ năng 3: Thương Lâm Hỏa Vũ",
        descriptionHtml:
          "Thái cổ thần thương, nhất kỵ vô song <br /> Gây sát thương lên mục tiêu trong phạm vi hình quạt phía trước, <br /> thời gian hồi chiêu 8 giây ",
      },
      {
        title: "Kỹ năng 4:  Không Sợ Hãi ",
        descriptionHtml:
          "Liệt thiên bách trảm, tuyệt thiên địa thông <br />Gây sát thương lên 3 mục tiêu trong phạm vi hình tròn quanh bản <br /> thân, thời gian hồi chiêu 12 giây ",
      },
    ],
    playStyle: {
      name: "Mê Đua Top",
      descriptionHtml:
        "<li>Mê Đua Top là cách chơi dành riêng cho những tiên hữu <br/>có khả năng tài chính mạnh mẽ và sẵn sàng chi tiêu lớn <br/>để nâng cao trải nghiệm chơi game của mình. Họ không <br/>ngại đầu tư vào các vật phẩm, nhân vật mạnh mẽ hoặc <br/>các tính năng đặc biệt để đạt được vị trí cao trên bảng <br/>xếp hạng. Với nguồn lực dồi dào, họ nhanh chóng vượt qua <br/>những nhiệm vụ mà game đưa ra, có được những lợi thế <br/>vượt trội so với những người chơi khác. Đối với họ, việc <br/>đua top không chỉ là một cuộc đua về kỹ năng mà còn là <br/>một cách thể hiện sự giàu có và đẳng cấp trong cộng <br/>đồng game.</li>",
      postSlug: "cach-choi-me-dua-top",
    },
  }),
  defineCharacter(2, {
    name: "Cầm Ca",
    descriptionHtml:
      "<li><span>Vũ khí: </span>Đàn</li> <li><span>Mô tả: </span>Một nam nhân vật tiên hiệp cầm đàn cổ. <br /> Anh sử dụng âm nhạc để điều khiển năng lượng <br /> và tạo ra luồng kiếm khí vô hình, sắc bén và chí <br />  mạng. Với vẻ ngoài điềm tĩnh và thanh tao, anh <br />  là hiện thân của sự kết hợp giữa nghệ thuật và <br /> võ công trong thế giới tiên hiệp.</li>",
    skills: [
      {
        title: "Kỹ năng 1: Thiên Địa Hoa Chương",
        descriptionHtml:
          "Đàn kiếm âm vang, phá địch vô tung <br /> Gây sát thương cho 3 mục tiêu trong phạm vi hình quạt phía trước, <br /> thời gian hồi chiêu 4 giây ",
      },
      {
        title: "Kỹ năng 2: Lục Tiên Kiếm Trận",
        descriptionHtml:
          "Đại âm hi thanh, kiếm đạo chí thuần <br /> Gây sát thương lên 3 mục tiêu trong khu vực hình tròn của mục tiêu, <br /> thời gian hồi chiêu 6 giây",
      },
      {
        title: "Kỹ năng 3: Phi Hồng Truy Ảnh",
        descriptionHtml:
          "Dư âm nhạc miên, thần kiếm phá thiên. Gây sát thương cho 3 mục <br /> tiêu trong phạm vi hình chữ nhật phía trước, có thể di chuyển trong <br /> thời gian thi triển chiêu, thời gian hồi chiêu 8 giây",
      },
      {
        title: "Kỹ năng 4:  Vạn Kiếm Quy Tông",
        descriptionHtml:
          "Thiên khởi kiếm khí, thá cổ đàn âm. Gây sát thương cho mục tiêu <br /> trong phạm vi hình tròn xung quanh bản thân, có thể di chuyển <br /> trong thời gian thi triển chiêu, thời gian hồi chiêu 12 giây",
      },
    ],
    playStyle: {
      name: "Cuồng PK",
      descriptionHtml:
        "<li>Cuồng PK là cách chơi dành riêng cho <br/>những tiên hữu thích tìm kiếm sự thử <br/>thách và cảm giác hồi hộp trong các <br/>cuộc đối đầu trực tiếp với người chơi <br/>khác. Họ yêu thích việc chiến đấu, đối <br/>đầu và thể hiện kỹ năng chiến thuật <br/>trong những trận đấu nảy lửa. Đối với <br/>họ, PK không chỉ là một phần của trò <br/>chơi mà là yếu tố chính để trải nghiệm <br/>sự hấp dẫn, kịch tính.</li>",
      postSlug: "cach-choi-cuong-pk",
    },
  }),
  defineCharacter(3, {
    name: "Toàn Cơ",
    descriptionHtml:
      "<li><span>Vũ khí: </span>Quạt</li> <li><span>Mô tả: </span>Một nữ nhân vật tiên hiệp quyền lực, cầm trong tay <br /> chiếc quạt thần bí. Với mỗi cái phẩy quạt, cô tạo ra những <br /> cơn gió mạnh mẽ, thổi bay mọi chướng ngại. Biệt danh <br /> Khiên Tinh Huyền Cơ Động thể hiện khả năng phòng thủ và <br /> tấn công linh hoạt của cô. Cô có vẻ ngoài thanh nhã nhưng <br /> mạnh mẽ, luôn di chuyển nhanh nhẹn như cơn gió, khiến <br /> đối thủ không thể đoán trước được. Trong thế giới thần ma, <br /> cô là biểu tượng của sự mạnh mẽ và duyên dáng, sử dụng <br /> gió để chiến đấu và bảo vệ mình.</li>",
    skills: [
      {
        title: "Kỹ năng 1: Phượng Vũ Thiên Kích",
        descriptionHtml:
          "Phiến vũ xuân thu, phá địch vô hình <br /> Gây sát thương lên 3 mục tiêu trong khu vực chỉ định, thời gian <br /> hồi chiêu 4 giây ",
      },
      {
        title: "Kỹ năng 2: Côn Sơn Ngọc Toái",
        descriptionHtml:
          "Long quyển thiên địa, tịch diệt thiên lý <br /> Gây sát thương lên 3 mục tiêu trong phạm vi hình chữ nhật phía <br /> trước, thời gian hồi chiêu 6 giây",
      },
      {
        title: "Kỹ năng 3: Phong Quyển Nộ Đào",
        descriptionHtml:
          "Phong khởi liệt diệm, thốn thảo bất sinh <br /> Gây sát thương lên 3 mục tiêu trong phạm vi hình tròn chỉ định, thời <br /> gian hồi chiêu 8 giây",
      },
      {
        title: "Kỹ năng 4:  Khuynh Thế Phong Hoa",
        descriptionHtml:
          "Thiên địa biến sắc, hủy thiên diệt địa <br /> Gây sát thương lên 3 mục tiêu trong phạm vi hình chữ nhật phía <br /> trước, thời gian hồi chiêu 12 giây",
      },
    ],
    playStyle: {
      name: "Thích An Nhàn",
      descriptionHtml:
        "<li>Thích An Nhàn là cách chơi dành riêng cho các <br/>tiên hữu tìm đến những trải nghiệm không quá <br/>căng thẳng, mà thay vào đó là sự thư giãn và <br/>khám phá thế giới ảo một cách nhẹ nhàng. Họ <br/>thường không đắm mình vào những trận đấu <br/>gay cấn hay các thử thách khó nhằn, mà chọn <br/>những nhiệm vụ đơn giản, như săn tìm tài <br/>nguyên, xây dựng và phát triển nhân vật theo <br/>một cách chậm rãi. Thay vì ganh đua với người <br/>chơi khác, họ tận hưởng việc khám phá cốt <br/>truyện, thư giãn với những hoạt động phụ, hoặc <br/>chỉ đơn giản là ngắm nhìn cảnh vật trong game. <br/>Với họ, game nhập vai không chỉ là cuộc chiến <br/>mà là một hành trình khám phá thế giới ảo <br/>trong một không gian yên bình và không vội vã.</li>",
      postSlug: "cach-choi-thich-an-nhan",
    },
  }),
  defineCharacter(4, {
    name: "Nguyệt Khôi",
    descriptionHtml:
      "<li><span>Vũ khí: </span>Kiếm</li> <li><span>Mô tả: </span>Với danh hiệu Dị Vọng Lượng Vô Hình, là một nữ <br /> nhân vật tiên hiệp bí ẩn và sắc sảo. Cầm thanh kiếm dài <br /> sắc bén, di chuyển nhanh như gió, và tấn công chí mạng <br /> khiến đối thủ không kịp phản ứng. Vẻ đẹp lộng lẫy kết hợp <br /> với khả năng vô hình và sức mạnh phi thường khiến cô trở <br /> thành một sát thủ vô hình trong thế giới thần ma.</li>",
    skills: [
      {
        title: "Kỹ năng 1: Ám Ảnh Bôn Lôi",
        descriptionHtml:
          "Cẩm y dạ hành, phá địch vô tung. Gây sát thương lên 3 mục tiêu <br /> trong phạm vi hình tròn chỉ định, sau đó nhảy đến vị trí mục tiêu và <br /> gây sát thương lần nữa, thời gian hồi chiêu 4 giây. ",
      },
      {
        title: "Kỹ năng 2: Tinh Trầm Địa Động",
        descriptionHtml:
          "Thần hành bách lý, nhất kiếm phong hầu <br />Lao về phía trước, gây sát thương lên 3 mục tiêu trong phạm vi hình <br /> chữ nhật phía trước, thời gian hồi chiêu 6 giây ",
      },
      {
        title: "Kỹ năng 3: Như Ảnh Tùy Hình",
        descriptionHtml:
          "Thiên Khuyết vô thương, thiên lý vô tức <br /> Gây sát thương lên mục tiêu trong phạm vi hình tròn chỉ định, thời <br /> gian hồi chiêu 8 giây",
      },
      {
        title: "Kỹ năng 4:  Vân Khởi Long Tương",
        descriptionHtml:
          "Ảnh phân thân, vô sở độn hình <br /> Gây sát thương lên 3 mục tiêu trong phạm vi hình tròn quanh bản <br /> thân, thời gian hồi chiêu 12 giây",
      },
    ],
    playStyle: {
      name: "Fashionista",
      descriptionHtml:
        "<li>Fashionista là cách chơi dành riêng cho <br/>những tiên hữu yêu thích thời trang và <br/>phong cách cá nhân. Họ không chỉ quan <br/>tâm đến việc hoàn thành nhiệm vụ hay <br/>chiến đấu mà còn đắm chìm trong việc <br/>tạo dựng những bộ trang phục độc đáo, <br/>thể hiện gu thẩm mỹ riêng. Với họ, mỗi <br/>nhân vật không chỉ là một chiến binh <br/>mạnh mẽ mà còn là một biểu tượng thời <br/>trang, phản ánh cá tính và sự sáng <br/>tạo trong thế giới ảo.</li>",
      postSlug: "cach-choi-fashionista",
    },
  }),
];
