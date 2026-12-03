/** Loại asset nhận diện được. `embed` = video nhúng ngoài (YouTube); `font` giữ để thống kê, không phải slot thay được. */
export type AssetKind = 'image' | 'icon' | 'video' | 'embed' | 'font';

/** Bản desktop / mobile theo hậu tố `--pc` / `--mb` (STANDARD mục 7). */
export type Variant = 'all' | 'pc' | 'mb';

/**
 * Nguồn gốc:
 *  - `template`: file tĩnh của template, thay được qua manifest
 *  - `cms`: dữ liệu đến từ API (mock trong template) — không phải asset của template
 *  - `effect`: ảnh hiệu ứng (lá rơi, hạt)
 *  - `font`: font chữ
 */
export type AssetOrigin = 'template' | 'cms' | 'effect' | 'font';

/** Vị trí theo quy ước thư mục `public/assets/...`. */
export interface FolderPlacement {
  scope: 'page' | 'layout' | 'common' | 'cms' | 'effects' | 'fonts' | 'videos' | 'root' | 'unknown';
  page?: string;
  section?: string;
  block?: string;
  /** Nhóm con trong section, ví dụ `character-01`. */
  group?: string;
}

export interface InventoryFile {
  /** Đường dẫn tương đối trong `public/`, dùng `/`. */
  file: string;
  /** URL phục vụ: `/` + file. */
  url: string;
  mime: string;
  bytes: number;
  width?: number;
  height?: number;
  /** SHA-256 (hex) nội dung file, chỉ với ảnh/icon: nhận ra asset trùng hệt (`similarGroups[].identical`). */
  contentHash?: string;
  /** pHash 64-bit (hex) nội dung ảnh; không có khi không decode được (svg, ico, lỗi). Xem `visual.ts`. */
  perceptualHash?: string;
  kind: AssetKind;
  /** Tiền tố vai trò theo STANDARD 7 (`bg`, `btn`, `icon`, ...) hoặc tên vai trò nhân vật (`art`, `thumb`, ...). */
  role: string | null;
  variant: Variant;
  /** Tên file không có hậu tố variant và đuôi. */
  stem: string;
  origin: AssetOrigin;
  folder: FolderPlacement;
}

/** Một chỗ trong source tham chiếu tới asset. */
export interface SourceReference {
  sourceFile: string;
  /** URL đã resolve; có thể chứa `*` khi một phần là biến runtime. */
  url: string;
  match: 'exact' | 'pattern';
}

export interface SourceFileInfo {
  file: string;
  isMock: boolean;
  /** Section khai báo trực tiếp trong file (`data-section="..."`, `name="hero"`). */
  declaredSections: string[];
  /** Section hiệu lực: khai báo trực tiếp, hoặc kế thừa từ file import nó. */
  sections: string[];
  blocks: string[];
  imports: string[];
}

export type PlacementMethod = 'folder' | 'folder+reference' | 'reference' | 'dom' | 'vertical' | 'none';

export interface Placement {
  page: string | null;
  /** Tên section; `null` khi asset thuộc layout, dùng chung hoặc chưa xác định. */
  section: string | null;
  block: string | null;
  group: string | null;
  bucket: 'section' | 'layout' | 'shared' | 'cms' | 'effect' | 'font' | 'unplaced';
  method: PlacementMethod;
  confidence: number;
  /** Mâu thuẫn giữa các tín hiệu (thư mục nói A, code dùng ở B). */
  conflicts: string[];
}

export interface RuntimeHit {
  viewport: string;
  top: number;
  left: number;
  width: number;
  height: number;
  visible: boolean;
  fixed: boolean;
  domSection: string | null;
  domBlock: string | null;
  via: 'img' | 'video' | 'poster' | 'background' | 'pseudo-background' | 'iframe' | 'svg';
  /** Phần tử có `data-api-fallback` (ảnh dự phòng đang hiện). */
  apiFallback?: boolean;
}

export interface DetectedAsset extends InventoryFile {
  /** Khoá slot theo semantic key của manifest (`home.hero.bg-hero.mb`). */
  slotKey: string;
  references: SourceReference[];
  /** Section của các file source tham chiếu tới asset. */
  usedInSections: string[];
  usedInBlocks: string[];
  placement: Placement;
  runtime: RuntimeHit[];
  /**
   * Ảnh dự phòng khi API (Hub CMS, ranking) trống/lỗi: tên `*-default`, chỉ được dùng qua hằng `FALLBACK_*`,
   * hoặc runtime thấy trên phần tử `[data-api-fallback]`. Vẫn là slot, `AssetMap` ghi `role: "fallback"`.
   */
  apiFallback: boolean;
  /**
   * File (trong `public/`) có cùng nội dung ảnh nhưng khác file: cùng kind, chênh kích thước ≤ 50px, pHash gần và khớp sau căn chỉnh
   * (`visual.ts`, detector 0.7.0). Không gồm file trùng SHA-256. Dùng cho `AssetMap.similarGroups`.
   */
  lookalikes?: string[];
}

export interface ExternalVideo {
  provider: 'youtube';
  id: string;
  sourceFile: string;
  origin: 'template' | 'cms';
}

export interface ColorUsage {
  sourceFile: string;
  context: 'theme' | 'class' | 'css' | 'token-usage' | 'computed';
  sections: string[];
}

export interface DetectedColor {
  /** `#rrggbb` hoặc `#rrggbbaa`, chữ thường. */
  value: string;
  /** Token `@theme` (`--color-crimson` -> `crimson`) nếu có. */
  token: string | null;
  usages: ColorUsage[];
  sections: string[];
}

export interface IconLibraryUse {
  library: string;
  names: string[];
  sourceFile: string;
  sections: string[];
}

/** Section theo thứ tự render của từng trang (đọc từ JSX của `src/app/**\/page.tsx`). */
export interface PageSections {
  /** Tên trang theo `data-page` của STANDARD 1: `home`, `news-list`, `news-detail`, `ranking`. */
  page: string;
  route: string;
  sections: string[];
}

export interface StaticDetection {
  templateDir: string;
  templateKey: string;
  knownSections: string[];
  pages: PageSections[];
  assets: DetectedAsset[];
  colors: DetectedColor[];
  externalVideos: ExternalVideo[];
  iconLibraries: IconLibraryUse[];
  inlineSvg: { sourceFile: string; count: number; sections: string[] }[];
  sourceFiles: SourceFileInfo[];
  warnings: string[];
}
