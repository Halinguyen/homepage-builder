import type { RawRankingItem } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — bảng xếp hạng lực chiến.
 * Khớp body của GET {gameServices}Ranking/GetRanking?gameId=&mode=&scope=
 * (API thật trả thẳng một mảng, KHÔNG có phong bì `{ success, data }`).
 *
 * Dữ liệu được sinh tự động (tên giả) để không chứa thông tin người chơi thật.
 */

interface RankingSeed {
  /** Số dòng của bảng. */
  size: number;
  /** Tiền tố tên (nhân vật hoặc bang hội). */
  namePrefixes: string[];
  /** Tiền tố tên server, ví dụ "ĐạiThánh-S". */
  serverPrefix: string;
  /** Số server đầu tiên và số lượng server trong dải. */
  firstServer: number;
  serverCount: number;
  /** Lực chiến của hạng 1. */
  topPower: number;
}

/** Biệt hiệu kèm ký tự đặc biệt/dấu tiếng Việt; hạng chia hết cho 10 dùng tên rất dài. */
const NAME_EPITHETS = ["·Vô Danh", "_Tử Y", " ★ Hỏa Nhãn", "~Bạch Lộ", "『Đông Phương』", "-Ảnh Nguyệt", "™Cân Đẩu"];
const LONG_NAME_EVERY = 10;
const LONG_NAME_SUFFIX = " Tề Thiên Đại Thánh Truyền Nhân";
const RANKING_SIZE = 100;

function buildRanking(seed: RankingSeed): RawRankingItem[] {
  return Array.from({ length: seed.size }, (_, index) => {
    const rank = index + 1;
    const prefix = seed.namePrefixes[index % seed.namePrefixes.length];
    return {
      id: String(2883000 + rank),
      name: `${prefix}${NAME_EPITHETS[index % NAME_EPITHETS.length]} ${String(rank).padStart(3, "0")}${
        rank % LONG_NAME_EVERY === 0 ? LONG_NAME_SUFFIX : ""
      }`,
      server: `${seed.serverPrefix}${seed.firstServer + ((index * 7) % seed.serverCount)}`,
      // Giảm dần đều ~3% mỗi hạng để bảng luôn đúng thứ tự.
      power: Math.round(seed.topPower * Math.pow(0.97, index)),
    };
  });
}

/** mode = "user", scope = "all": BXH Server. */
export const MOCK_RANKING_USER_ALL = buildRanking({
  size: RANKING_SIZE,
  namePrefixes: ["Thiên Mệnh", "Hành Giả", "Đại Thánh", "Tiểu Yêu", "Tiên Tử"],
  serverPrefix: "ĐạiThánh-S",
  firstServer: 1,
  serverCount: 61,
  topPower: 37029151220,
});

/** mode = "guild", scope = "all": BXH Bang Hội. */
export const MOCK_RANKING_GUILD_ALL = buildRanking({
  size: RANKING_SIZE,
  namePrefixes: ["Hoa Quả Sơn", "Long Cung", "Vạn Yêu", "Thiên Cung"],
  serverPrefix: "LụcCăn-S",
  firstServer: 1,
  serverCount: 50,
  topPower: 37029151220,
});

/** mode = "user", scope = "area": BXH TOP Cụm (cụm server mới). */
export const MOCK_RANKING_USER_AREA = buildRanking({
  size: RANKING_SIZE,
  namePrefixes: ["Thiên Mệnh", "Hành Giả", "Tiểu Yêu"],
  serverPrefix: "ThủyLiêm-S",
  firstServer: 36,
  serverCount: 22,
  topPower: 230350304,
});
