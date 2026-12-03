import { formatNumber } from "@/lib/format";
import type { RankingEntry } from "@/lib/vtvlive-sdk/index";

/**
 * BLOCK/ranking/RankingTableBlock — bảng xếp hạng 4 cột (bản gốc: `.bxh-pane`).
 *
 * Cột: Hạng (15%) | Tên (35%, cắt bớt nếu dài) | Server (20%) | Lực chiến (30%).
 * Hạng 1-3 hiển thị huy hiệu ảnh, từ hạng 4 hiển thị số.
 * Danh sách cuộn dọc, chiều cao tối đa co theo màn hình (bản gốc: 30.208vw / 39.063vw).
 */

/** Số hạng đầu được hiển thị bằng huy hiệu. */
const BADGE_RANK_COUNT = 3;
const BADGE_DIR = "/assets/images/home/ranking";

/** Độ rộng 4 cột, dùng chung cho hàng tiêu đề và hàng dữ liệu. */
const COLUMN_CLASSES = [
  "flex w-[15%] items-center justify-center text-center",
  "w-[35%] overflow-hidden text-center text-ellipsis",
  "w-[20%] text-center",
  "w-[30%] text-center",
];

const ROW_CLASS = "fs-25 flex items-center py-10 text-white mb:fs-19 mb:py-7";

interface RankingTableBlockProps {
  /** Tiêu đề cột tên ("Tên nhân vật" hoặc "Tên bang hội"). */
  nameHeader: string;
  /** Danh sách xếp hạng; `null` khi chưa nạp xong. */
  entries: RankingEntry[] | null;
  /** Đang nạp: chưa hiển thị hàng nào. */
  isLoading: boolean;
}

export function RankingTableBlock({ nameHeader, entries, isLoading }: RankingTableBlockProps) {
  const rows = entries ?? [];
  const isEmpty = !isLoading && rows.length === 0;
  const headers = ["Hạng", nameHeader, "Server", "Lực chiến"];

  return (
    <div
      data-block="ranking-table"
      className="animate-[fade-in-up_0.5s_ease-in-out_forwards]"
    >
      {/* Hàng tiêu đề */}
      <div className="fs-34 mb-10 flex items-center text-white mb:fs-24">
        {headers.map((header, index) => (
          <div key={header} className={COLUMN_CLASSES[index]}>
            {header}
          </div>
        ))}
      </div>

      {/* Danh sách cuộn */}
      <div className="scrollbar-ranking max-h-[30.208vw] overflow-y-auto mb:max-h-[39.063vw]">
        {isEmpty && (
          <div className={ROW_CLASS}>
            <div className={COLUMN_CLASSES[1]}>Dữ liệu đang được cập nhật...</div>
          </div>
        )}
        {rows.map((entry, index) => {
          const rank = index + 1;
          return (
            <div key={rank} className={ROW_CLASS}>
              <div className={COLUMN_CLASSES[0]}>
                {rank <= BADGE_RANK_COUNT ? (
                  <img
                    src={`${BADGE_DIR}/icon-top-${rank}.png`}
                    alt={`Top ${rank}`}
                    className="mx-auto h-auto w-62 mb:w-38"
                  />
                ) : (
                  rank
                )}
              </div>
              <div data-api-source="ranking" className={COLUMN_CLASSES[1]}>{entry.name}</div>
              <div data-api-source="ranking" className={COLUMN_CLASSES[2]}>{entry.server}</div>
              <div data-api-source="ranking" className={COLUMN_CLASSES[3]}>{formatNumber(entry.power ?? 0)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
