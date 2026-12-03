import { describe, expect, it } from "vitest";
import { composeManifest, initialManifest } from "./manifest-client";
import { compareTokens, normalizeHex, parseThemeText, removeColor, setColor, themeToText, tokenError } from "./theme-colors";

describe("theme-colors", () => {
  it("normalizeHex chuẩn hoá về dạng manifest chấp nhận", () => {
    expect(normalizeHex("#ABC")).toBe("#abc");
    expect(normalizeHex("d97706")).toBe("#d97706");
    expect(normalizeHex("#1234")).toBe("#11223344");
    expect(normalizeHex("#d97706ff")).toBe("#d97706");
    expect(normalizeHex("#d9770680")).toBe("#d9770680");
    expect(normalizeHex("#12")).toBeNull();
    expect(normalizeHex("red")).toBeNull();
  });

  it("parseThemeText đọc object, giữ trường khác, báo lỗi rõ", () => {
    const r = parseThemeText('{ "colors": { "primary": "#fff" }, "fontFamily": "Inter" }');
    expect(r).toEqual({ ok: true, theme: { colors: { primary: "#fff" }, fontFamily: "Inter" } });
    expect(parseThemeText("{}")).toEqual({ ok: true, theme: { colors: {} } });
    expect(parseThemeText("{ bad").ok).toBe(false);
    expect(parseThemeText("[]").ok).toBe(false);
    expect(parseThemeText('{ "colors": { "a": 1 } }').ok).toBe(false);
  });

  it("setColor / removeColor không đổi object gốc", () => {
    const t = { colors: { primary: "#000" }, fontFamily: "Inter" };
    expect(setColor(t, "accent", "#fff")).toEqual({ colors: { primary: "#000", accent: "#fff" }, fontFamily: "Inter" });
    expect(removeColor(t, "primary")).toEqual({ colors: {}, fontFamily: "Inter" });
    expect(t.colors).toEqual({ primary: "#000" });
  });

  it("compareTokens tìm token còn thiếu và token lạ", () => {
    expect(compareTokens(["primary", "background", "accent"], { background: "#fff", legacy: "#000" })).toEqual({
      missing: ["primary", "accent"],
      unsupported: ["legacy"],
    });
    expect(compareTokens([], {})).toEqual({ missing: [], unsupported: [] });
  });

  it("tokenError theo regex của schema", () => {
    expect(tokenError("tab-active", {})).toBeNull();
    expect(tokenError("", {})).not.toBeNull();
    expect(tokenError("Primary", {})).not.toBeNull();
    expect(tokenError("a_b", {})).not.toBeNull();
    expect(tokenError("primary", { primary: "#000" })).toBe("Token đã có");
  });

  it("text sinh ra từ trình sửa màu qua được validate manifest", () => {
    const base = initialManifest({ projectId: "p1", repositoryId: "r1", commitSha: "abcdef1" });
    const theme = setColor({ colors: {} }, "primary", normalizeHex("#1234")!);
    expect(composeManifest(base, { theme: themeToText(theme) }).ok).toBe(true);
  });
});
