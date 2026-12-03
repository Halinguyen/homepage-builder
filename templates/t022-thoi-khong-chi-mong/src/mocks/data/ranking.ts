import type { RawRankingItem } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — bảng xếp hạng lực chiến.
 * Khớp body của GET {gameServices}Ranking/GetRanking?gameId=&mode=&scope=
 * (API thật trả thẳng một mảng, KHÔNG có phong bì `{ success, data }`).
 *
 * Dữ liệu được sinh tự động (tên giả) để không chứa thông tin người chơi thật.
 */
const MOCK_RANKING_SIZE = 100;

interface RankingSeed {
  /** Tên ngắn luân phiên (độ dài gần với tên thật trên live). */
  names: string[];
  /** Tên server luân phiên (dạng "S161~S224", "Thời Không 97"... như dữ liệu thật). */
  servers: string[];
  /** Lực chiến của hạng 1. */
  topPower: number;
  /** Hệ số giảm lực chiến giữa hai hạng liên tiếp. */
  decay: number;
}

function buildRanking(seed: RankingSeed): RawRankingItem[] {
  return Array.from({ length: MOCK_RANKING_SIZE }, (_, index) => {
    const rank = index + 1;
    return {
      id: String(382700000000 + rank),
      // Thỉnh thoảng có hậu tố ".sNNN" như tên nhân vật thật (làm cột tên rộng như live).
      name: `${seed.names[index % seed.names.length]} ${rank}${rank % 8 === 0 ? `.s${rank * 3}` : ""}`,
      server: seed.servers[(index * 7) % seed.servers.length],
      // Giảm dần để bảng luôn đúng thứ tự; hệ số chọn cho hạng 100 cùng cỡ số như live.
      power: Math.round(seed.topPower * Math.pow(seed.decay, index)),
    };
  });
}

const PLAYER_NAMES = ["Tiên Hữu", "Đạo Hữu", "Kiếm Tiên", "Lãng Khách", "Tiên Tử"];
const GUILD_NAMES = ["Thiên Môn", "Vân Tông", "Kiếm Các", "Nguyệt Lâu"];
const SERVER_RANGES = ["S161~S224", "S1~S32", "S33~S96", "Thời Không 97", "Thiên Khải 93", "Vinh Diệu 89"];
const AREA_SERVERS = ["Thiên Mệnh 23", "Thiên Mệnh 25", "Thiên Mệnh 27", "Thiên Mệnh 29"];

/** mode = "user", scope = "all": BXH Server. */
export const MOCK_RANKING_USER_ALL = buildRanking({
  names: PLAYER_NAMES,
  servers: SERVER_RANGES,
  topPower: 4127263195889,
  decay: 0.9475,
});

/** mode = "guild", scope = "all": BXH Tông Môn. */
export const MOCK_RANKING_GUILD_ALL = buildRanking({
  names: GUILD_NAMES,
  servers: SERVER_RANGES,
  topPower: 9128762938929,
  decay: 0.9129,
});

/** mode = "user", scope = "area": BXH Top Cụm. */
export const MOCK_RANKING_USER_AREA = buildRanking({
  names: PLAYER_NAMES,
  servers: AREA_SERVERS,
  topPower: 1125580671,
  decay: 0.937,
});
