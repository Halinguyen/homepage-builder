import { formatNumber } from "@/lib/format";
import type { RankingEntry } from "@/lib/vtvlive-sdk/index";

/**
 * BLOCK/ranking/RankingTableBlock — bảng xếp hạng 4 cột (bản gốc: `.bxh-pane` + `renderBxhRows()`).
 *
 * Cột: Hạng (15%) | Tên nhân vật (35%) | Server (20%) | Lực chiến (30%).
 * Hạng 1-3 hiển thị huy hiệu ảnh, từ hạng 4 hiển thị số.
 * Danh sách cuộn dọc; chiều cao tối đa co theo khung giấy để không tràn ra ngoài.
 * Ô dữ liệu từ API mang `data-api-source="ranking"`; huy hiệu top 1-3 và hàng tiêu đề là slot tĩnh, không gắn.
 */

/** Số hạng đầu được hiển thị bằng huy hiệu. */
const BADGE_RANK_COUNT = 3;
const BADGE_DIR = "/assets/images/home/ranking";

const COLUMN_HEADERS = ["Hạng", "Tên nhân vật", "Server", "Lực chiến"];
/** Độ rộng 4 cột, dùng chung cho hàng tiêu đề và hàng dữ liệu. */
const COLUMN_CLASSES = [
  "flex w-[15%] items-center justify-center text-center",
  "w-[35%] text-center",
  "w-[20%] text-center",
  "w-[30%] text-center",
];

const ROW_CLASS =
  "fs-32 flex items-center border-b-[2px] border-[#dcb795] py-12 font-medium text-[#331e0f] last:border-b-0 mb:fs-30";

interface RankingTableBlockProps {
  /** Danh sách xếp hạng; `null` khi chưa nạp xong. */
  entries: RankingEntry[] | null;
  /** Đang nạp: chưa hiển thị hàng nào (giống bản gốc). */
  isLoading: boolean;
}

export function RankingTableBlock({ entries, isLoading }: RankingTableBlockProps) {
  const rows = entries ?? [];
  const isEmpty = !isLoading && rows.length === 0;

  return (
    <div
      data-block="ranking-table"
      className="animate-[fade-in-up_0.5s_ease-in-out_forwards]"
    >
      {/* Hàng tiêu đề */}
      <div className="fs-40 mb-15 flex items-center font-bold text-[#4a2911] mb:fs-37">
        {COLUMN_HEADERS.map((header, index) => (
          <div key={header} className={COLUMN_CLASSES[index]}>
            {header}
          </div>
        ))}
      </div>

      {/* Danh sách cuộn */}
      {/*
        Chiều cao tối đa của danh sách phải co theo khung giấy (ảnh nền co theo
        chiều rộng màn hình). Bản gốc đặt cứng 650px / 400px / 250px nên bị tràn
        khỏi khung giấy khi màn hình hẹp; ở đây giới hạn thêm theo đơn vị thiết kế:
        desktop 650px thiết kế; mobile giữ 250px / 400px nhưng không quá 640px thiết kế.
      */}
      <div className="max-h-650 overflow-y-auto mb:max-h-[min(250px,calc(var(--spacing)*640))] tablet:max-h-[min(400px,calc(var(--spacing)*640))]">
        {isEmpty && (
          <div className={ROW_CLASS}>
            <div className="w-full text-center">Chưa có dữ liệu</div>
          </div>
        )}
        {rows.map((entry, index) => {
          const rank = index + 1;
          return (
            <div key={rank} className={ROW_CLASS}>
              <div className={COLUMN_CLASSES[0]}>
                {rank <= BADGE_RANK_COUNT ? (
                  // Bản gốc đặt cứng 2.5vw bằng style inline cho cả desktop lẫn mobile.
                  <img
                    src={`${BADGE_DIR}/icon-top-${rank}.png`}
                    alt={`Top ${rank}`}
                    className="mx-auto h-auto w-[2.5vw]"
                  />
                ) : (
                  rank
                )}
              </div>
              <div data-api-source="ranking" className={COLUMN_CLASSES[1]}>{entry.name || "N/A"}</div>
              <div data-api-source="ranking" className={COLUMN_CLASSES[2]}>{entry.server || "N/A"}</div>
              <div data-api-source="ranking" className={COLUMN_CLASSES[3]}>{formatNumber(entry.power || 0)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
