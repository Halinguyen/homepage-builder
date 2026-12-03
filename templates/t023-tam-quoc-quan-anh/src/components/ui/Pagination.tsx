/**
 * UI/Pagination — thanh phân trang của trang danh sách tin (block `pagination`)
 * (bản gốc: `components/Pagination.tsx`).
 * Element: nút "Trang Trước", các nút số trang, nút "Trang Sau", dòng "Tổng N trang".
 * Mỗi nút là một ảnh khung, chữ đè lên giữa.
 */

const ASSET_DIR = "/assets/images/news";
const LABEL_CENTER_CLASS = "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2";
const STEP_BUTTON_CLASS =
  "flex h-40 items-center justify-center px-16 text-[#424749] transition-colors relative whitespace-nowrap disabled:opacity-50";

interface PaginationProps {
  totalPages: number;
  /** Trang hiện tại, bắt đầu từ 1. */
  currentPage: number;
  /** Gọi với số trang muốn tới (có thể ngoài khoảng; nơi nhận tự kiểm tra). */
  onPageChange: (page: number) => void;
}

export function Pagination({ totalPages, currentPage, onPageChange }: PaginationProps) {
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav data-block="pagination" aria-label="Phân trang tin tức">
      <ul className="flex items-center gap-8 font-serif fs-14 leading-20">
        <li>
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={STEP_BUTTON_CLASS}
          >
            <img src={`${ASSET_DIR}/frame-page.png`} alt="" className="object-contain" />
            <span className={`${LABEL_CENTER_CLASS} text-[#424749] fs-18 leading-28 font-sans`}>
              Trang Trước
            </span>
          </button>
        </li>

        {pages.map((page) => {
          const isCurrent = page === currentPage;
          return (
            <li key={page}>
              <button
                type="button"
                aria-current={isCurrent ? "page" : undefined}
                onClick={() => onPageChange(page)}
                className="flex items-center justify-center relative"
              >
                <img
                  src={`${ASSET_DIR}/frame-page-number.png`}
                  alt=""
                  className={`object-contain ${isCurrent ? "hidden" : "block"}`}
                />
                <img
                  src={`${ASSET_DIR}/frame-page-number-active.png`}
                  alt=""
                  className={`object-contain ${isCurrent ? "block" : "hidden"}`}
                />
                <span
                  className={`${LABEL_CENTER_CLASS} ${
                    isCurrent ? "text-white" : "text-[#424749]"
                  } fs-24 leading-32 font-sans`}
                >
                  {page}
                </span>
              </button>
            </li>
          );
        })}

        <li>
          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={STEP_BUTTON_CLASS}
          >
            <img src={`${ASSET_DIR}/frame-page.png`} alt="" className="object-contain" />
            <span className={`${LABEL_CENTER_CLASS} text-[#424749] fs-18 leading-28 font-sans`}>
              Trang Sau
            </span>
          </button>
        </li>

        <li className="ml-8 text-stone-600">Tổng {totalPages} trang</li>
      </ul>
    </nav>
  );
}
