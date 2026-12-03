import type { RawRankingItem } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — bảng xếp hạng lực chiến.
 * Khớp body của GET {gameServices}Ranking/GetRanking?gameId=&mode=&scope=
 * (API thật trả thẳng một mảng, KHÔNG có phong bì `{ success, data }`).
 *
 * Dữ liệu được sinh tự động (tên nhân vật giả) để không chứa thông tin người chơi thật.
 */
const MOCK_RANKING_SIZE = 100;

const NAME_PREFIXES = ["Thiếu Hiệp", "Đại Hiệp", "Kiếm Khách", "Lãng Tử", "Nữ Hiệp"];

/** Biệt hiệu kèm ký tự đặc biệt/dấu tiếng Việt; hạng chia hết cho 10 dùng tên rất dài. */
const NAME_EPITHETS = ["·Vô Danh", "_Tử Y", " ★ Kiếm Tôn", "~Bạch Lộ", "『Đông Phương』", "-Ảnh Nguyệt", "™Nhất Kiếm"];
const LONG_NAME_EVERY = 10;
const LONG_NAME_SUFFIX = " Thiên Hạ Đệ Nhất Cổ Mộ Truyền Nhân";

interface RankingSeed {
  /** Lực chiến của hạng 1. */
  topPower: number;
  /** Số server đầu tiên trong dải server. */
  firstServer: number;
  /** Số lượng server trong dải. */
  serverCount: number;
}

function buildRanking(seed: RankingSeed): RawRankingItem[] {
  return Array.from({ length: MOCK_RANKING_SIZE }, (_, index) => {
    const rank = index + 1;
    const prefix = NAME_PREFIXES[index % NAME_PREFIXES.length];
    return {
      id: String(4249601700000 + rank),
      name: `${prefix}${NAME_EPITHETS[index % NAME_EPITHETS.length]} ${String(rank).padStart(3, "0")}${
        rank % LONG_NAME_EVERY === 0 ? LONG_NAME_SUFFIX : ""
      }`,
      server: `Giang Hồ ${seed.firstServer + ((index * 7) % seed.serverCount)}`,
      // Giảm dần đều ~1.6% mỗi hạng để bảng luôn đúng thứ tự.
      power: Math.round(seed.topPower * Math.pow(0.984, index)),
    };
  });
}

/** scope = "all": BXH toàn server. */
export const MOCK_RANKING_ALL = buildRanking({
  topPower: 81128990,
  firstServer: 1,
  serverCount: 1040,
});

/** scope = "area": BXH theo cụm server mới. */
export const MOCK_RANKING_AREA = buildRanking({
  topPower: 5406732,
  firstServer: 1481,
  serverCount: 6,
});
