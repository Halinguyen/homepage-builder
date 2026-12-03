import { SECTION_IDS } from "./sections";

/**
 * CONTENT/NAVIGATION — dữ liệu tĩnh của menu header (TopNav và MobileNavigation).
 */
export interface MenuItem {
  /** Nhãn hiển thị. */
  label: string;
  /** id section đích; `null` = link về trang chủ "/". */
  sectionId: string | null;
}

/** Menu của trang chủ: mỗi mục cuộn tới một section. */
export const HOME_MENU: MenuItem[] = [
  { label: "Trang Chủ", sectionId: SECTION_IDS.hero },
  { label: "Tin Tức Sự Kiện", sectionId: SECTION_IDS.news },
  { label: "Giới Thiệu Tướng", sectionId: SECTION_IDS.characters },
  { label: "Bảng Xếp Hạng", sectionId: SECTION_IDS.ranking },
  { label: "Hình Ảnh Đặc Sắc", sectionId: SECTION_IDS.gallery },
];

/** Menu của trang tin tức / chi tiết tin: "Trang Chủ" quay về "/", mục còn lại cuộn tới nội dung. */
export function buildNewsPageMenu(contentSectionId: string): MenuItem[] {
  return [
    { label: "Trang Chủ", sectionId: null },
    { label: "Tin Tức Sự Kiện", sectionId: contentSectionId },
  ];
}

/**
 * Khoá localStorage ghi nhớ người dùng đi từ đâu tới trang tin, để nút
 * "Quay lại" đưa về đúng chỗ (bản gốc: "urlRedirect" = "home" | "new").
 */
export const RETURN_TO_STORAGE_KEY = "urlRedirect";
export const RETURN_TO = { home: "home", newsList: "new" } as const;

/** Mục menu kèm trạng thái "section tương ứng đang lộ trong khung nhìn". */
export interface HeaderMenuItem extends MenuItem {
  isInView: boolean;
}
