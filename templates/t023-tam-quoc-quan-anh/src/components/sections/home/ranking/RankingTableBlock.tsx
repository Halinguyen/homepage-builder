import type { RankingEntry } from "@/lib/vtvlive-sdk/index";

/**
 * BLOCK/ranking/RankingTableBlock — bảng xếp hạng 4 cột: Hạng | Tên nhân vật | Server | Lực chiến.
 * Hạng 1-3 hiển thị huy hiệu ảnh, từ hạng 4 hiển thị số.
 * `variant` chọn bộ style desktop hoặc mobile (màu chữ, cỡ chữ, bề rộng cột khác nhau).
 */

/** Số hạng đầu được hiển thị bằng huy hiệu. */
const BADGE_RANK_COUNT = 3;
const BADGE_DIR = "/assets/images/home/ranking";
const BADGE_ALTS = ["1st", "2nd", "3rd"];

const COLUMN_HEADERS = ["Hạng", "Tên nhân vật", "Server", "Lực chiến"];
const CELL_CLASS = "py-8 px-8 border border-[#d5ab7f]";
const HEADER_CELL_CLASS = "py-12 px-8 border border-[#d5ab7f]";

interface TableStyle {
  row: string;
  rankCell: string;
  nameCell: string;
  serverCell: string;
  powerCell: string;
}

const TABLE_STYLES: Record<"desktop" | "mobile", TableStyle> = {
  desktop: {
    row: "text-[#c64a39] fs-18",
    rankCell: "w-86",
    nameCell: "",
    serverCell: "",
    powerCell: "",
  },
  mobile: {
    row: "bg-[#FFF8ED] text-[#7C4B1B] fs-23",
    rankCell: "w-56",
    nameCell: "font-bold w-140 fs-18 leading-28",
    serverCell: "font-bold w-100 fs-18 leading-28",
    powerCell: "font-bold w-140 fs-18 leading-28",
  },
};

interface RankingTableBlockProps {
  rows: RankingEntry[];
  variant: "desktop" | "mobile";
}

export function RankingTableBlock({ rows, variant }: RankingTableBlockProps) {
  const style = TABLE_STYLES[variant];

  return (
    <table
      data-block="ranking-table"
      className="w-full text-center border-separate border-spacing-0 bg-transparent"
    >
      <thead>
        <tr className="bg-[#ffdbc1] text-[#652d00] font-bold fs-18 leading-28">
          {COLUMN_HEADERS.map((header) => (
            <th key={header} className={HEADER_CELL_CLASS}>
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((entry, index) => (
          <tr key={index} className={style.row}>
            <td className={`${CELL_CLASS} ${style.rankCell}`}>
              {index < BADGE_RANK_COUNT ? (
                <img
                  src={`${BADGE_DIR}/icon-top-${index + 1}.png`}
                  alt={BADGE_ALTS[index]}
                  className="inline w-24 h-24 mr-4"
                />
              ) : (
                index + 1
              )}
            </td>
            <td data-api-source="ranking" className={`${CELL_CLASS} ${style.nameCell}`}>{entry.name}</td>
            <td data-api-source="ranking" className={`${CELL_CLASS} ${style.serverCell}`}>{entry.server}</td>
            <td data-api-source="ranking" className={`${CELL_CLASS} ${style.powerCell}`}>
              {(entry.power ?? 0).toLocaleString("vi-VN")}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
