import { MOCK_CATEGORIES } from "./categories.ts";
import type { MockPostSeed } from "./posts.ts";

/**
 * MOCK DATA — bài viết sinh thêm (tất định, không dùng Math.random / Date.now).
 * Bài sinh thêm luôn CŨ hơn bài có sẵn của cùng chuyên mục, nên thứ tự ngày giảm dần được giữ nguyên.
 */

/** Id bài sinh thêm đếm lùi từ số này (thấp hơn mọi id có sẵn). */
const FILLER_ID_START = 860;
/** Khoảng cách ngày giữa hai bài sinh thêm liên tiếp. */
const FILLER_DAY_STEP = 3;
const DAY_MS = 86_400_000;
/** Giờ Việt Nam = UTC+7. */
const VN_OFFSET_MS = 7 * 3_600_000;

/** Cứ mỗi N bài gắn nhãn NEW / HOT (bài đã HOT giữ nguyên). */
const NEW_EVERY = 4;
const HOT_EVERY = 9;
const HOT_OFFSET = 4;

/** Tiêu đề mẫu theo chuyên mục; `{n}` là số thứ tự. Mẫu thứ 3 trở đi dài để thử cắt dòng. */
const TITLE_TEMPLATES: Record<number, string[]> = {
  63: [
    "Thông báo bảo trì máy chủ đợt {n}",
    "Cập nhật phiên bản {n}: thêm tướng mới",
    "Tổng hợp thay đổi phiên bản {n} - tối ưu hiệu năng, bổ sung tướng mới, điều chỉnh cân bằng chiến trường Tam Quốc",
  ],
  64: [
    "Sự kiện đua top lực chiến đợt {n}",
    "Mở máy chủ mới - nhận quà liền tay {n}",
    "Đại tiệc Tam Quốc lần {n}: đăng nhập mỗi ngày nhận tướng đỏ, nạp tích luỹ nhận kim cương và thời trang giới hạn",
  ],
  65: [
    "Hướng dẫn nhận quà tân thủ bước {n}",
    "Bí kíp lên cấp nhanh phần {n}",
    "Cẩm nang xây dựng đội hình phần {n} - cách phối tướng, chọn trận pháp và nâng cấp trang bị hiệu quả cho Chủ Công",
  ],
};

/** "Đề cử" → "de-cu": bỏ dấu, chữ thường, nối bằng gạch ngang. */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const pad = (value: number): string => String(value).padStart(2, "0");

/** Dựng `created_at` (UTC, ISO) và `published_at` (giờ VN, "dd/mm/yyyy - hh:mm:ss") từ mốc thời gian. */
function formatDates(timeMs: number): Pick<MockPostSeed, "created_at" | "published_at"> {
  const utc = new Date(timeMs);
  const vn = new Date(timeMs + VN_OFFSET_MS);
  return {
    created_at: utc.toISOString().replace(".000Z", ".000000Z"),
    published_at:
      `${pad(vn.getUTCDate())}/${pad(vn.getUTCMonth() + 1)}/${vn.getUTCFullYear()}` +
      ` - ${pad(vn.getUTCHours())}:${pad(vn.getUTCMinutes())}:${pad(vn.getUTCSeconds())}`,
  };
}

/** Bài sinh thêm cho từng chuyên mục cho tới khi đủ `perCategory` bài. */
export function buildFillerPosts(
  existing: MockPostSeed[],
  perCategory: number,
): MockPostSeed[] {
  let nextId = FILLER_ID_START;
  return MOCK_CATEGORIES.flatMap((category) => {
    const own = existing.filter((seed) => seed.category_id === category.id);
    const oldest = Math.min(...own.map((seed) => Date.parse(seed.created_at)));
    const templates = TITLE_TEMPLATES[category.id] ?? TITLE_TEMPLATES[63];
    return Array.from({ length: Math.max(0, perCategory - own.length) }, (_, index) => {
      const number = index + 1;
      const title = templates[index % templates.length].replace("{n}", String(number));
      return {
        id: nextId--,
        category_id: category.id,
        title,
        slug: `${slugify(title)}-${category.id}-${number}`,
        status: 0,
        status_label: "",
        ...formatDates(oldest - (index + 1) * FILLER_DAY_STEP * DAY_MS),
      };
    });
  });
}

/** Gắn nhãn NEW / HOT xen kẽ trong từng chuyên mục (bài đã có nhãn giữ nguyên). */
export function applyLabels(seeds: MockPostSeed[]): MockPostSeed[] {
  const positions = new Map<number, number>();
  return seeds.map((seed) => {
    const position = positions.get(seed.category_id) ?? 0;
    positions.set(seed.category_id, position + 1);
    if (seed.status_label) return seed;
    if (position % HOT_EVERY === HOT_OFFSET) {
      return { ...seed, status: 1, status_label: "HOT" };
    }
    if (position % NEW_EVERY === 1) return { ...seed, status_label: "NEW" };
    return seed;
  });
}
