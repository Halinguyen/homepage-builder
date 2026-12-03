import { formatNumber } from "@/lib/format";
import type { RankingEntry } from "@/lib/vtvlive-sdk/index";

/**
 * BLOCK/ranking/RankingTableBlock — bảng xếp hạng 4 cột (bản gốc: `.table-rank-content`).
 *
 * Cột: Hạng | Tên nhân vật | Server | Lực chiến. Hạng 1-3 hiển thị huy hiệu ảnh.
 * Bảng cuộn dọc trong khung cao tối đa 648px thiết kế (mobile 560px), tự co theo màn hình.
 * Cỡ chữ và padding ô dùng giá trị vw của bản gốc (2vw, 1.4vw, .35vw...) vì không
 * tròn px thiết kế.
 */

/** Số hạng đầu được hiển thị bằng huy hiệu. */
const BADGE_RANK_COUNT = 3;
const BADGE_DIR = "/assets/images/home/ranking";

const COLUMN_HEADERS = ["Hạng", "Tên nhân vật", "Server", "Lực chiến"];

const CELL_CLASS = "p-[0.35vw] text-center text-white mb:px-7 mb:py-[1vw]";
const HEADER_CELL_CLASS = `${CELL_CLASS} text-[2vw] font-normal mb:text-[3.7vw]`;
const BODY_CELL_CLASS = `${CELL_CLASS} border-b-[length:--spacing(3)] border-[rgba(234,207,167,0.61)] text-[1.4vw] group-last:border-b-0 mb:border-b-[length:--spacing(2)] mb:text-[3vw]`;

interface RankingTableBlockProps {
  /** Danh sách xếp hạng; `null` khi chưa nạp xong. */
  entries: RankingEntry[] | null;
  /** Đang nạp: chưa hiển thị hàng nào. */
  isLoading: boolean;
}

export function RankingTableBlock({ entries, isLoading }: RankingTableBlockProps) {
  const rows = entries ?? [];
  const isEmpty = !isLoading && rows.length === 0;

  return (
    <div
      data-block="ranking-table"
      className="max-h-648 w-full overflow-y-auto pr-10 font-league mb:mx-auto mb:-mt-10 mb:max-h-560 mb:pr-6 [&::-webkit-scrollbar]:w-5 [&::-webkit-scrollbar]:bg-[rgba(6,76,239,0.345)] mb:[&::-webkit-scrollbar]:w-3 [&::-webkit-scrollbar-thumb]:bg-white"
    >
      <table className="w-full border-collapse">
        <thead>
          <tr>
            {COLUMN_HEADERS.map((header) => (
              <th key={header} className={HEADER_CELL_CLASS}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isEmpty && (
            <tr className="group">
              <td colSpan={COLUMN_HEADERS.length} className={BODY_CELL_CLASS}>
                Hiện chưa có dữ liệu
              </td>
            </tr>
          )}
          {rows.map((entry, index) => {
            const rank = index + 1;
            return (
              <tr key={rank} className="group">
                <td className={BODY_CELL_CLASS}>
                  {rank <= BADGE_RANK_COUNT ? (
                    <span
                      role="img"
                      aria-label={`Top ${rank}`}
                      style={{ backgroundImage: `url(${BADGE_DIR}/icon-top-${rank}.png)` }}
                      className="m-auto block h-49 w-56 bg-cover bg-center bg-no-repeat mb:h-48 mb:w-48"
                    />
                  ) : (
                    rank
                  )}
                </td>
                <td data-api-source="ranking" className={BODY_CELL_CLASS}>{entry.name}</td>
                <td data-api-source="ranking" className={BODY_CELL_CLASS}>{entry.server}</td>
                <td data-api-source="ranking" className={BODY_CELL_CLASS}>{formatNumber(entry.power ?? 0)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
