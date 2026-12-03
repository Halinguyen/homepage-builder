/**
 * Helper thuần cho trình sửa màu theme. Bản nháp theme lưu dạng JSON text (giống các phần manifest khác),
 * nên trình sửa trực quan đọc/ghi qua text này để ô JSON và bảng màu luôn khớp nhau.
 */

/** Cùng regex với `theme.colors` trong `packages/manifest/src/schema.ts`. */
export const TOKEN_PATTERN = /^[a-z][a-zA-Z0-9-]*$/;
const HEX_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export type ThemeDraft = { colors: Record<string, string>; [key: string]: unknown };

export type ParsedTheme = { ok: true; theme: ThemeDraft } | { ok: false; reason: string };

/** Đọc JSON phần theme. Không validate màu ở đây: lỗi giá trị do validate manifest báo. */
export function parseThemeText(text: string): ParsedTheme {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, reason: "JSON phần theme đang lỗi cú pháp" };
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) return { ok: false, reason: "Phần theme phải là object" };
  const obj = value as Record<string, unknown>;
  const colors = obj.colors ?? {};
  if (typeof colors !== "object" || colors === null || Array.isArray(colors)) return { ok: false, reason: "`colors` phải là object" };
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(colors)) {
    if (typeof v !== "string") return { ok: false, reason: `Màu \`${k}\` phải là chuỗi` };
    out[k] = v;
  }
  return { ok: true, theme: { ...obj, colors: out } };
}

export const themeToText = (theme: ThemeDraft): string => JSON.stringify(theme, null, 2);

export const isValidHex = (v: string): boolean => HEX_PATTERN.test(v);

/**
 * Chuẩn hoá về dạng manifest chấp nhận (#RGB, #RRGGBB, #RRGGBBAA), chữ thường.
 * `#RGBA` (picker cho phép) được mở rộng thành `#RRGGBBAA`; alpha `ff` bị bỏ cho gọn.
 * Trả `null` nếu không phải mã hex hợp lệ.
 */
export function normalizeHex(input: string): string | null {
  const v = input.trim().toLowerCase();
  const withHash = v.startsWith("#") ? v : `#${v}`;
  if (!isValidHex(withHash)) return null;
  let hex = withHash.slice(1);
  if (hex.length === 4) hex = [...hex].map((c) => c + c).join("");
  if (hex.length === 8 && hex.endsWith("ff")) hex = hex.slice(0, 6);
  return `#${hex}`;
}

export function setColor(theme: ThemeDraft, token: string, value: string): ThemeDraft {
  return { ...theme, colors: { ...theme.colors, [token]: value } };
}

export function removeColor(theme: ThemeDraft, token: string): ThemeDraft {
  const { [token]: _removed, ...colors } = theme.colors;
  return { ...theme, colors };
}

/** So danh sách token template hỗ trợ với màu đang có: token còn thiếu (giữ thứ tự template) và token lạ. */
export function compareTokens(supported: readonly string[], colors: Record<string, string>): { missing: string[]; unsupported: string[] } {
  const set = new Set(supported);
  return {
    missing: supported.filter((t) => !(t in colors)),
    unsupported: Object.keys(colors).filter((t) => !set.has(t)),
  };
}

/** Lỗi khi thêm token mới, hoặc `null` nếu được. */
export function tokenError(token: string, existing: Record<string, string>): string | null {
  if (!token) return "Nhập tên token";
  if (!TOKEN_PATTERN.test(token)) return "Chữ thường đầu, chỉ gồm chữ, số, `-`";
  if (token in existing) return "Token đã có";
  return null;
}
