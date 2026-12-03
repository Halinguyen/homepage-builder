import type { RawRankingItem } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — bảng xếp hạng lực chiến.
 * Khớp body của GET {gameServices}Ranking/GetRanking?gameId=&mode=&scope=
 * (API thật trả thẳng một mảng, KHÔNG có phong bì `{ success, data }`).
 *
 * Dữ liệu được sinh tự động (tên nhân vật giả) để không chứa thông tin người chơi thật,
 * nhưng cùng DẠNG với dữ liệu thật: tên dài 2–20 ký tự (trung bình ~10), một số tên có
 * ký tự trang trí rộng, nên độ rộng cột và chiều cao dòng của bảng gần với bản live.
 */
const MOCK_RANKING_SIZE = 100;

/** Từ ghép thành tên giả. */
const NAME_WORDS = [
  "Tiểu", "Long", "Hổ", "Phụng", "Quân", "Vũ", "Thiên", "Kiếm", "Nguyệt", "Ảnh",
  "Lăng", "Tuyết", "Hỏa", "Bạch", "Tử", "Minh", "Sương", "Phong", "Hàn", "Dạ",
];

/** Độ dài tên (ký tự) lặp theo vòng; trung bình ~10, tối thiểu 2, tối đa 20. */
const NAME_LENGTHS = [8, 12, 5, 9, 14, 7, 11, 3, 10, 6, 16, 2, 13, 8, 20, 5, 9, 12, 7, 18];

/** Cứ mỗi N hạng có một tên bọc ký tự trang trí (người chơi thật hay đặt kiểu này). */
const DECORATED_EVERY = 5;

/** Số hạng đầu luôn dùng tên thường. */
const PLAIN_TOP_COUNT = 6;

/** Tên từ độ dài này trở lên được viết hoa. */
const LONG_NAME_LENGTH = 16;

interface RankingSeed {
  /** Lực chiến của hạng 1. */
  topPower: number;
  /** Số server đầu tiên trong dải server. */
  firstServer: number;
  /** Số lượng server trong dải. */
  serverCount: number;
  /** Lệch vị trí khi chọn độ dài tên, để hai bảng không giống hệt nhau. */
  lengthOffset: number;
}

/** Ghép các từ rồi cắt đúng `length` ký tự. */
function buildName(index: number, length: number): string {
  let name = "";
  for (let step = 0; name.length < length; step++) {
    name += `${NAME_WORDS[(index * 3 + step) % NAME_WORDS.length]} `;
  }
  return name.slice(0, length).trim();
}

function buildRanking(seed: RankingSeed): RawRankingItem[] {
  return Array.from({ length: MOCK_RANKING_SIZE }, (_, index) => {
    const rank = index + 1;
    const length = NAME_LENGTHS[(index + seed.lengthOffset) % NAME_LENGTHS.length];
    const rawName = buildName(index, length);
    // Tên dài viết hoa (chữ rộng hơn) như nhiều tên thật.
    const baseName = length >= LONG_NAME_LENGTH ? rawName.toUpperCase() : rawName;
    // Các hạng đầu giữ tên thường (khớp live: hàng trên cùng không có ký tự lạ làm cao dòng).
    const isDecorated =
      length >= LONG_NAME_LENGTH || (rank > PLAIN_TOP_COUNT && rank % DECORATED_EVERY === 2);
    const isLong = length >= LONG_NAME_LENGTH;
    const decoratedName = isLong
      ? `꧁༺★${baseName.slice(0, length - 6)}★༻꧂`
      : `꧁༺${baseName.slice(0, 7)}༻꧂`;
    return {
      id: String(1074266000 + rank),
      name: isDecorated ? decoratedName : baseName,
      server: `Mê Ta ${seed.firstServer + ((index * 7) % seed.serverCount)}`,
      // Giảm dần đều ~1.6% mỗi hạng để bảng luôn đúng thứ tự.
      power: Math.round(seed.topPower * Math.pow(0.984, index)),
    };
  });
}

/** scope = "all": BXH toàn server. */
export const MOCK_RANKING_ALL = buildRanking({
  topPower: 1229632779,
  firstServer: 1,
  serverCount: 620,
  lengthOffset: 0,
});

/** scope = "area": BXH theo cụm server mới. */
export const MOCK_RANKING_AREA = buildRanking({
  topPower: 57651273,
  firstServer: 629,
  serverCount: 16,
  lengthOffset: 3,
});
