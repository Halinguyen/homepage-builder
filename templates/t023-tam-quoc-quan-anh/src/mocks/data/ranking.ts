import type { RawRankingItem } from "@/lib/vtvlive-sdk/index";

/**
 * MOCK DATA — bảng xếp hạng lực chiến.
 * Khớp body của GET {gameServices}Ranking/GetRanking?gameId=&mode=&scope=
 * (API thật trả thẳng một mảng, KHÔNG có phong bì `{ success, data }`).
 *
 * Dữ liệu được sinh tự động (tên nhân vật giả) để không chứa thông tin người chơi thật,
 * nhưng cùng DẠNG với dữ liệu thật để cột bảng có độ rộng giống bản live:
 *   - tên dài 4-19 ký tự, trộn họ tên Việt, tiền tố cụm ("VN ", "12 ") và ký tự trang trí;
 *   - server dạng "Quần Anh 290" (tới 3 chữ số) xen "Phong Hoa 93"; tab cụm là "Triệu Vân 51..63";
 *   - lực chiến giảm dần: hạng 1 là 10 chữ số (2.187.356.502), hạng 100 là 9 chữ số.
 * Bảng tự co cột theo ô rộng nhất (max-content) và từ dài nhất không có khoảng trắng
 * (min-content, quyết định cột khi bảng mobile bị chật), nên mỗi tab có vài tên "chốt độ rộng"
 * (`anchorNames`) khớp với tên dài nhất của live: một tên nhiều từ rộng nhất, một tên liền không
 * dấu cách dài nhất.
 */
const MOCK_RANKING_SIZE = 100;

const FAMILY_NAMES = ["Lê", "Trần", "Hoàng", "Vũ", "Đặng", "Bùi", "Đỗ", "Hồ", "Ngô", "Dương"];
const GIVEN_NAMES = [
  "Thiên Long",
  "Bảo Trâm",
  "Minh Khôi",
  "Hải Đăng",
  "Phong Vân",
  "Tuệ Lâm",
  "Gia Bảo",
  "Anh Dũng",
  "Kiếm Tâm",
  "Nhật Quang",
  "Hồng Nhan",
  "Tử Long",
  "Mộc Lan",
  "Chí Kiên",
  "Bạch Hổ",
];
/** Tiền tố / trang trí, xen kẽ để độ dài và ký tự giống tên thật. */
const DECORATE: ((name: string) => string)[] = [
  (name) => name,
  (name) => name,
  (name) => name,
  (name) => `VN ${name}`,
  (name) => name,
  (name) => `12 ${name}`,
  (name) => name,
  (name) => `✿${name}✿`,
  (name) => name,
  (name) => name.replace(" ", ""),
  (name) => `${name}☆`,
  (name) => name,
];

interface RankingSeed {
  /** Lực chiến của hạng 1. */
  topPower: number;
  /** Hệ số giảm lực chiến giữa hai hạng liền nhau. */
  powerDecay: number;
  /** Tên chốt độ rộng cột, đặt liên tiếp từ hạng ANCHOR_NAME_RANK. */
  anchorNames: string[];
  /** Sinh tên server của hạng (index từ 0). */
  serverOf: (index: number) => string;
}

/** Hạng (index từ 0) của tên chốt đầu tiên. */
const ANCHOR_NAME_RANK = 12;

function buildName(index: number): string {
  const family = FAMILY_NAMES[index % FAMILY_NAMES.length];
  const given = GIVEN_NAMES[(index * 7) % GIVEN_NAMES.length];
  return DECORATE[index % DECORATE.length](`${family} ${given}`);
}

function buildRanking(seed: RankingSeed): RawRankingItem[] {
  return Array.from({ length: MOCK_RANKING_SIZE }, (_, index) => ({
    id: String(182481215000001 + index),
    name: seed.anchorNames[index - ANCHOR_NAME_RANK] ?? buildName(index),
    server: seed.serverOf(index),
    power: Math.round(seed.topPower * Math.pow(seed.powerDecay, index)),
  }));
}

/**
 * Tên server của tab "all". Bản live: 69/100 dòng có server đủ dài để xuống dòng ở mobile
 * ("Quần Anh" + 3 chữ số, hoặc "Phong Hoa NN"), 31 dòng còn lại là "Quần Anh" 1-2 chữ số.
 * 20 dòng đầu theo đúng kiểu dài/ngắn của live (T = dài); từ dòng 20, `(index * 37) % 80`
 * là hoán vị của 0..79 nên có đúng 56 dòng dài (13 + 56 = 69).
 */
const FIRST_ROWS_LONG_PATTERN = "...TTTTT.TTTT.T.TT.T";
const REST_LONG_ROWS = 56;
function isLongServerRow(index: number): boolean {
  if (index < FIRST_ROWS_LONG_PATTERN.length) return FIRST_ROWS_LONG_PATTERN[index] === "T";
  return (index * 37) % 80 < REST_LONG_ROWS;
}
function allScopeServer(index: number): string {
  if (!isLongServerRow(index)) return `Quần Anh ${1 + ((index * 11) % 99)}`;
  if (index % 3 === 0) return `Phong Hoa ${10 + ((index * 13) % 90)}`;
  return `Quần Anh ${100 + ((index * 97) % 650)}`;
}

/** scope = "all": BXH toàn server (server 1-3 chữ số, có xen cụm "Phong Hoa"). */
export const MOCK_RANKING_ALL = buildRanking({
  topPower: 2187356502,
  powerDecay: 0.9855,
  anchorNames: ["ThiênĐịaNhấtKiếm_Đế"],
  serverOf: allScopeServer,
});

/** scope = "area": BXH theo cụm server mới. */
export const MOCK_RANKING_AREA = buildRanking({
  topPower: 22462475,
  powerDecay: 0.9848,
  anchorNames: ["TQ♛ Bạch Hổ Vô Song", "BạchHổVôSong1"],
  serverOf: (index) => `Triệu Vân ${51 + ((index * 5) % 13)}`,
});
