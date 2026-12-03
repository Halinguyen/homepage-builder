"use client";

import {
  MdKeyboardDoubleArrowLeft,
  MdKeyboardDoubleArrowRight,
} from "react-icons/md";

/**
 * UI/Pagination — thanh phân trang ô vuông đen, trang đang chọn nền đỏ.
 * Thay cho `<Pagination>` của MUI ở bản gốc (class `wrapper_Pagination`);
 * kích thước, màu, font sao lại từ kết quả hiển thị của bản gốc.
 *
 * Quy tắc rút gọn giống MUI: luôn hiện trang đầu, trang cuối, trang hiện tại và
 * 1 trang hai bên; phần bị ẩn thay bằng dấu "…".
 */

/** Số trang hiện ở mỗi đầu và mỗi bên trang hiện tại (mặc định của MUI). */
const BOUNDARY_COUNT = 1;
const SIBLING_COUNT = 1;
const ELLIPSIS = "…";

type PageToken = number | "start-ellipsis" | "end-ellipsis";

const range = (start: number, end: number): number[] =>
  Array.from({ length: Math.max(end - start + 1, 0) }, (_, index) => start + index);

/** Danh sách ô cần vẽ (thuật toán `usePagination` của MUI). */
function buildPageTokens(count: number, page: number): PageToken[] {
  const startPages = range(1, Math.min(BOUNDARY_COUNT, count));
  const endPages = range(Math.max(count - BOUNDARY_COUNT + 1, BOUNDARY_COUNT + 1), count);

  const siblingsStart = Math.max(
    Math.min(page - SIBLING_COUNT, count - BOUNDARY_COUNT - SIBLING_COUNT * 2 - 1),
    BOUNDARY_COUNT + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(page + SIBLING_COUNT, BOUNDARY_COUNT + SIBLING_COUNT * 2 + 2),
    endPages.length > 0 ? endPages[0] - 2 : count - 1,
  );

  const beforeSiblings: PageToken[] =
    siblingsStart > BOUNDARY_COUNT + 2
      ? ["start-ellipsis"]
      : BOUNDARY_COUNT + 1 < count - BOUNDARY_COUNT
        ? [BOUNDARY_COUNT + 1]
        : [];
  const afterSiblings: PageToken[] =
    siblingsEnd < count - BOUNDARY_COUNT - 1
      ? ["end-ellipsis"]
      : count - BOUNDARY_COUNT > BOUNDARY_COUNT
        ? [count - BOUNDARY_COUNT]
        : [];

  return [
    ...startPages,
    ...beforeSiblings,
    ...range(siblingsStart, siblingsEnd),
    ...afterSiblings,
    ...endPages,
  ];
}

/** Ô phân trang: 32x32px, viền mảnh, chữ 20px (font Helvetica/Arial như bản gốc). */
const ITEM_CLASS =
  "inline-flex items-center justify-center box-border min-w-32 h-32 px-6 mx-3 border border-solid font-pagination fs-20 leading-28 tracking-[0.01071em] text-white text-center transition-colors duration-[250ms] disabled:opacity-[0.38] disabled:cursor-default";
const ITEM_DEFAULT_CLASS = "bg-black border-black/[0.23]";
const ITEM_SELECTED_CLASS = "bg-[red] border-transparent";
const ARROW_ICON_CLASS = "block -mx-8";

interface PaginationProps {
  /** Tổng số trang. */
  count: number;
  /** Trang hiện tại (bắt đầu từ 1). */
  page: number;
  onChange: (page: number) => void;
}

export function Pagination({ count, page, onChange }: PaginationProps) {
  return (
    <nav aria-label="Phân trang" data-block="pagination">
      <ul className="flex flex-wrap items-center">
        <li>
          <button
            type="button"
            aria-label="Trang trước"
            disabled={page <= 1}
            onClick={() => onChange(page - 1)}
            className={`${ITEM_CLASS} ${ITEM_DEFAULT_CLASS}`}
          >
            <MdKeyboardDoubleArrowLeft className={ARROW_ICON_CLASS} />
          </button>
        </li>
        {buildPageTokens(count, page).map((token) => (
          <li key={token}>
            {typeof token === "number" ? (
              <button
                type="button"
                aria-label={`Trang ${token}`}
                aria-current={token === page ? "true" : undefined}
                onClick={() => onChange(token)}
                className={`${ITEM_CLASS} ${token === page ? ITEM_SELECTED_CLASS : ITEM_DEFAULT_CLASS}`}
              >
                {token}
              </button>
            ) : (
              <div className={`${ITEM_CLASS} ${ITEM_DEFAULT_CLASS}`}>{ELLIPSIS}</div>
            )}
          </li>
        ))}
        <li>
          <button
            type="button"
            aria-label="Trang sau"
            disabled={page >= count}
            onClick={() => onChange(page + 1)}
            className={`${ITEM_CLASS} ${ITEM_DEFAULT_CLASS}`}
          >
            <MdKeyboardDoubleArrowRight className={ARROW_ICON_CLASS} />
          </button>
        </li>
      </ul>
    </nav>
  );
}
