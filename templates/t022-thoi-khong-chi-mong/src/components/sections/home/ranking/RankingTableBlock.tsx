import { formatNumber } from "@/lib/format";
import type { RankingEntry } from "@/lib/vtvlive-sdk/index";

/**
 * BLOCK/ranking/RankingTableBlock — bảng xếp hạng 4 cột (bản gốc: `.table-rank-content table`).
 *
 * Cột: Hạng | Tên nhân vật | Server | Lực chiến.
 * Hạng 1-3 hiển thị huy hiệu ảnh, từ hạng 4 hiển thị số.
 * Mỗi hàng dùng thứ hạng làm `key` (API thật có thể trả trùng `id`, làm React giữ lại hàng cũ khi đổi tab).
 * Bảng cuộn dọc trong khung; chiều cao tối đa co theo màn hình nên không tràn khung.
 */

/** Số hạng đầu được hiển thị bằng huy hiệu. */
const BADGE_RANK_COUNT = 3;
const COLUMN_HEADERS = ["Hạng", "Tên nhân vật", "Server", "Lực chiến"];

const CELL_CLASS = "p-10 text-center text-white mb:p-6";
const HEADER_CELL_CLASS = `${CELL_CLASS} fs-34 bg-[#ffffff1a] font-bold mb:fs-18`;
const BODY_CELL_CLASS = `${CELL_CLASS} fs-28 border-b-[1px] border-[rgba(255,255,255,0.1)] mb:fs-15`;
/** Huy hiệu hạng 1-3 (ảnh nền). Viết đủ từng class để Tailwind nhận diện. */
const BADGE_CLASSES = [
  "bg-[url(/assets/images/home/ranking/icon-top-1.png)]",
  "bg-[url(/assets/images/home/ranking/icon-top-2.png)]",
  "bg-[url(/assets/images/home/ranking/icon-top-3.png)]",
];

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
      className="scrollbar-ranking mx-auto mt-20 max-h-648 w-[90%] overflow-y-auto pr-10 mb:max-h-370 mb:pr-6"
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
        <tbody className="[&>tr:last-child>td]:border-b-0">
          {isEmpty && (
            <tr>
              <td colSpan={COLUMN_HEADERS.length} className={BODY_CELL_CLASS}>
                Hiện chưa có dữ liệu
              </td>
            </tr>
          )}
          {rows.map((entry, index) => {
            const rank = index + 1;
            return (
              <tr key={rank}>
                <td className={BODY_CELL_CLASS}>
                  {rank <= BADGE_RANK_COUNT ? (
                    <span
                      role="img"
                      aria-label={`Top ${rank}`}
                      className={`m-auto block h-49 w-56 bg-cover bg-center bg-no-repeat mb:h-27 mb:w-30 ${BADGE_CLASSES[index]}`}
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
