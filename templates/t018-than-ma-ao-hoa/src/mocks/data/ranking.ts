import type { RankingScope, RawRankingItem } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — bảng xếp hạng lực chiến.
 * Khớp body của GET {gameService}/api/Ranking/GetRanking?gameId=&mode=&scope=
 * (API thật trả thẳng một mảng, KHÔNG có phong bì `{ statusCode, data }`).
 *
 * Tên nhân vật là tên giả (không chứa thông tin người chơi thật) nhưng được chọn để
 * có CÙNG DẠNG và độ rộng chữ với dữ liệu thật: bảng dùng cột tự co theo ô rộng nhất, nên
 * tên rộng nhất mỗi bảng (`WIDEST_NAME`) và tên server rộng nhất được đặt sao cho độ rộng
 * cột khớp bản live. Mỗi scope 100 dòng (live chỉ có 100 / 18 / 33) để thấy bảng dài và thanh cuộn.
 */

/** Tên giả thường gặp (ngắn hơn tên rộng nhất); lặp lại sẽ thêm số đuôi. */
const NAME_POOL = [
  "ThiênLong", "KiếmTiên", "MaTôn", "ĐạoHữu", "LinhVũ", "AnhKiệt88", "HắcPhong", "BạchLinh",
  "TuyếtNhi", "Phong•Vân", "ĐếQuân", "VânHạc", "SátThần", "NgọcLan", "MinhNguyệt", "HỏaVũ",
  "Thanh*Kiếm", "Dạ°Lang", "TiểuMa", "ThầnKiếm", "LamSơn", "BáThiên", "HoaTuyết", "NhậtQuang",
];

/** Tên rộng nhất của từng bảng (đo bằng chữ 24px Roboto: ~143.5px / ~142.6px). */
const WIDEST_NAME: Record<RankingScope, string> = {
  all: "Bảo*Nữ*Hiệp",
  area: "Bảo*Nữ*Hiệp",
  hero: "Thu*Nữ*Hiệp",
};

interface RankingSeed {
  scope: RankingScope;
  /** Số dòng của bảng. */
  size: number;
  /** Lực chiến của hạng 1. */
  topPower: number;
  /** Tạo tên server cho dòng thứ `index`. */
  serverAt: (index: number) => string;
}

function buildName(index: number, scope: RankingScope): string {
  // Hạng 3 là tên rộng nhất, giống bảng thật.
  if (index === 2) return WIDEST_NAME[scope];
  const base = NAME_POOL[index % NAME_POOL.length];
  const round = Math.floor(index / NAME_POOL.length);
  return round === 0 ? base : `${base}${round + 1}`;
}

function buildRanking(seed: RankingSeed): RawRankingItem[] {
  return Array.from({ length: seed.size }, (_, index) => {
    const rank = index + 1;
    return {
      id: String(32113800 + rank),
      name: buildName(index, seed.scope),
      server: seed.serverAt(index),
      // Giảm dần ~6% mỗi hạng để bảng luôn đúng thứ tự.
      power: Math.round(seed.topPower * Math.pow(0.94, index)),
    };
  });
}

/** Server của bảng toàn server: có một tên dài nhất ("ĐệNhấtBáoThủ") như bản thật. */
const ALL_SERVERS = ["ĐệNhấtBáoThủ", "Chiến Thần 2", "Celebrated", "ThầnMa103", "Chiến Thần5", "ThầnMa78", "ẢoHóa183"];

/** Dữ liệu theo từng `scope` của API. */
export const MOCK_RANKINGS: Record<RankingScope, RawRankingItem[]> = {
  /** BXH toàn server. */
  all: buildRanking({
    scope: "all",
    size: 100,
    topPower: 216547389451043,
    serverAt: (index) => ALL_SERVERS[index % ALL_SERVERS.length],
  }),
  /** BXH theo cụm server mới. */
  area: buildRanking({
    scope: "area",
    size: 100,
    topPower: 15517494334642,
    serverAt: (index) => `ẢoHóa${2 + ((index * 7) % 44)}`,
  }),
  /** BXH server anh hùng. */
  hero: buildRanking({
    scope: "hero",
    size: 100,
    topPower: 20005025652102,
    serverAt: (index) => `Chiến Thần${index % 3 === 1 ? " " : ""}${3 + ((index * 5) % 20)}`,
  }),
};
