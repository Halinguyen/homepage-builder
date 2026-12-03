import { z } from "zod";

type Issue = Parameters<NonNullable<z.core.$ZodConfig["customError"]>>[0];

/**
 * Thông báo lỗi validate thân thiện cho form (tiếng Việt). Trả `undefined` để rơi về locale `vi` của Zod.
 * Message đặt riêng trong schema (vd. `refine(..., 'Chỉ nhận https://')`) vẫn được ưu tiên hơn hàm này.
 */
export function friendlyZodMessage(issue: Issue): string | undefined {
  switch (issue.code) {
    case "invalid_type":
      if (issue.input === undefined || issue.input === null || issue.input === "") return "Bắt buộc nhập hoặc chọn";
      return undefined;
    case "too_small":
      if (issue.origin === "string") return Number(issue.minimum) <= 1 ? "Không được để trống" : `Tối thiểu ${issue.minimum} ký tự`;
      return undefined;
    case "too_big":
      if (issue.origin === "string") return `Tối đa ${issue.maximum} ký tự`;
      return undefined;
    case "invalid_format":
      if (issue.format === "url") return "URL không hợp lệ";
      if (issue.format === "uuid") return issue.input ? "Giá trị không hợp lệ" : "Bắt buộc chọn";
      return undefined;
    default:
      return undefined;
  }
}

let configured = false;

/** Gọi một lần phía client trước khi form validate. Cấu hình là toàn cục cho mọi schema Zod (kể cả `@wp/contracts`). */
export function configureZodVi(): void {
  if (configured) return;
  configured = true;
  z.config(z.locales.vi());
  z.config({ customError: friendlyZodMessage });
}
