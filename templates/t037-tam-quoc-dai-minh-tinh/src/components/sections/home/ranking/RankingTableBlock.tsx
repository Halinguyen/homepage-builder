import type { RankingEntry } from "@/lib/vtvlive-sdk/index";

/**
 * BLOCK/ranking/RankingTableBlock — bảng xếp hạng 4 cột (bản gốc: phần <table> trong `home/Rank.tsx`).
 *
 * Cột: HẠNG (10%) | TÊN NHÂN VẬT (40%) | SERVER (25%) | LỰC CHIẾN (phần còn lại).
 * Hạng 1-3 hiển thị huy hiệu ảnh, từ hạng 4 hiển thị số. Hàng tiêu đề dính trên cùng khi cuộn.
 * Khi chưa có dòng nào, bảng hiện một dòng thông báo (`statusText`).
 *
 * Hai biến thể khác nhau về cỡ chữ, khoảng đệm và chiều cao vùng cuộn.
 */

/** Số hạng đầu được hiển thị bằng huy hiệu. */
const BADGE_RANK_COUNT = 3;
const BADGE_DIR = "/assets/images/home/ranking";

const COLUMN_HEADERS = ["HẠNG", "TÊN NHÂN VẬT", "SERVER", "LỰC CHIẾN"];
/** Độ rộng 4 cột; cột cuối chiếm phần còn lại. */
const COLUMN_WIDTHS = ["w-[10%]", "w-[40%]", "w-[25%]", ""];

const BORDER_RIGHT = "border-r-2 border-r-maroon";
const BORDER_BOTTOM = "border-b-2 border-b-maroon";

interface VariantStyle {
  /** Vùng cuộn bao quanh bảng. */
  scroller: string;
  table: string;
  headerCell: string;
  rankCell: string;
  textCell: string;
  badge: string;
  rankNumber: string;
  statusText: string;
}

const VARIANT_STYLES: Record<"desktop" | "mobile", VariantStyle> = {
  desktop: {
    scroller: "w-880 max-h-384 px-12 pc:mt-16",
    table: "min-h-[380px]",
    headerCell: "fs-14 ranking-wide:fs-24",
    rankCell: "",
    textCell: "p-8 fs-12 ranking-wide:fs-24",
    badge: "aspect-42/32 w-40",
    rankNumber: "fs-12 ranking-wide:fs-24",
    statusText: "fs-18",
  },
  mobile: {
    // Bản gốc đặt cứng 85vh (cao theo màn hình thật) nên trên điện thoại màn hình cao
    // bảng dài quá đáy section và bị cắt. Ở đây dùng 600px thiết kế để bảng luôn nằm
    // gọn trong section (section mobile cao ~1005px, bảng bắt đầu ở ~344px).
    scroller: "mt-40 max-h-600 w-[90%]",
    table: "min-h-600",
    headerCell: "px-4 py-12 fs-16",
    rankCell: "px-4 py-12",
    textCell: "px-8 py-12 fs-14",
    badge: "h-39 w-50",
    rankNumber: "text-center fs-14",
    statusText: "fs-16",
  },
};

interface RankingTableBlockProps {
  variant: "desktop" | "mobile";
  entries: RankingEntry[];
  /** Thông báo khi bảng chưa có dòng nào (đang nạp / rỗng / lỗi). */
  statusText: string;
}

export function RankingTableBlock({ variant, entries, statusText }: RankingTableBlockProps) {
  const style = VARIANT_STYLES[variant];

  return (
    <div
      data-block="ranking-table"
      className={`scrollbar-content overflow-y-auto ${style.scroller}`}
    >
      <table
        className={`w-full border-separate border-spacing-0 border-2 border-maroon ${style.table}`}
      >
        <thead>
          <tr>
            {COLUMN_HEADERS.map((header, index) => {
              const isLast = index === COLUMN_HEADERS.length - 1;
              return (
                <th
                  key={header}
                  className={`sticky top-0 z-10 bg-[#F5F0E1] text-center font-bold text-maroon ${BORDER_BOTTOM} ${
                    isLast ? "" : BORDER_RIGHT
                  } ${COLUMN_WIDTHS[index]} ${style.headerCell}`}
                >
                  {header}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {entries.length === 0 && (
            <tr>
              <td colSpan={COLUMN_HEADERS.length} className="py-40 text-center">
                <span className={`text-[#00000080] ${style.statusText}`}>{statusText}</span>
              </td>
            </tr>
          )}

          {entries.map((entry, index) => {
            const rank = index + 1;
            const textCellClass = `text-center font-semibold text-black ${BORDER_BOTTOM} ${style.textCell}`;
            return (
              <tr key={rank}>
                <td
                  className={`text-center ${BORDER_RIGHT} ${BORDER_BOTTOM} ${COLUMN_WIDTHS[0]} ${style.rankCell}`}
                >
                  {rank <= BADGE_RANK_COUNT ? (
                    <img
                      src={`${BADGE_DIR}/icon-top-${rank}.webp`}
                      alt="icon"
                      className={`mx-auto ${style.badge}`}
                    />
                  ) : (
                    <span className={`font-semibold ${style.rankNumber}`}>{rank}</span>
                  )}
                </td>
                <td data-api-source="ranking" className={`${textCellClass} ${BORDER_RIGHT} ${COLUMN_WIDTHS[1]}`}>
                  {entry.name}
                </td>
                <td data-api-source="ranking" className={`${textCellClass} ${BORDER_RIGHT} ${COLUMN_WIDTHS[2]}`}>
                  {entry.server}
                </td>
                <td data-api-source="ranking" className={textCellClass}>
                  {(entry.power ?? 0).toLocaleString("vi-VN")}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
