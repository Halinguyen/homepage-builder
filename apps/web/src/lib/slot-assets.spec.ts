import { describe, expect, it } from "vitest";
import { acceptedMimeOf, rejectFileReason, rejectRefReason, targetKeysOf, withSlotAsset } from "./slot-assets";

const slot = { key: "home.hero.bg.pc", acceptedMime: ["image/png", "image/webp"], current: null };

describe("slot-assets", () => {
  it("rejectFileReason: nhận đúng MIME, từ chối loại khác / file rỗng", () => {
    expect(rejectFileReason(slot, { type: "image/png", size: 10 })).toBeNull();
    expect(rejectFileReason(slot, { type: "image/gif", size: 10 })).toBe("Slot chỉ nhận png, webp");
    expect(rejectFileReason(slot, { type: "", size: 10 })).toMatch(/loại file/);
    expect(rejectFileReason(slot, { type: "image/png", size: 0 })).toBe("File rỗng");
  });

  it("rejectRefReason: không thả vào chính nó, ảnh đang dùng, hay MIME không hợp", () => {
    const drag = { fromKey: "home.hero.bg.mb", ref: { objectKey: "projects/p/assets/a.png", mimeType: "image/png" }, url: "u" };
    expect(rejectRefReason(slot, drag)).toBeNull();
    expect(rejectRefReason({ ...slot, key: "home.hero.bg.mb" }, drag)).toBe("Cùng slot");
    expect(rejectRefReason({ ...slot, current: { url: "u", mimeType: "image/png", assetId: "a", objectKey: drag.ref.objectKey } }, drag)).toMatch(/đã dùng/);
    expect(rejectRefReason({ ...slot, acceptedMime: ["image/webp"] }, drag)).toBe("Slot chỉ nhận webp");
  });

  it("withSlotAsset: đặt / bỏ ghi đè, không đụng phần khác, không sửa đầu vào", () => {
    const base = { schemaVersion: 1, content: { a: 1 }, assets: { "home.logo": { objectKey: "k1", mimeType: "image/png" } } };
    const set = withSlotAsset(base, "home.hero.bg.pc", { objectKey: "k2", mimeType: "image/webp" });
    expect(set.assets).toEqual({ "home.logo": { objectKey: "k1", mimeType: "image/png" }, "home.hero.bg.pc": { objectKey: "k2", mimeType: "image/webp" } });
    expect(set.content).toBe(base.content);
    expect(Object.keys(base.assets)).toEqual(["home.logo"]);
    expect(withSlotAsset(set, "home.logo", null).assets).toEqual({ "home.hero.bg.pc": { objectKey: "k2", mimeType: "image/webp" } });
    expect(withSlotAsset({}, "x", null).assets).toEqual({});
  });

  it("nhóm đã gộp: thay một slot = thay mọi thành viên; MIME lấy giao của nhóm", () => {
    const mergedGroup = { id: "mg-1", name: "hero 01 - Nút (×2)", size: 2, slotKeys: ["a", "b"], acceptedMime: ["image/webp"] };
    const inGroup = { ...slot, key: "a", mergedGroup };
    expect(targetKeysOf(inGroup)).toEqual(["a", "b"]);
    expect(targetKeysOf(slot)).toEqual(["home.hero.bg.pc"]);
    expect(acceptedMimeOf(inGroup)).toEqual(["image/webp"]);
    expect(rejectFileReason(inGroup, { type: "image/png", size: 1 })).toBe("Nhóm chỉ nhận webp");
    const m = withSlotAsset({ assets: { c: { objectKey: "o0", mimeType: "image/png" } } }, ["a", "b"], { objectKey: "o1", mimeType: "image/webp" });
    expect(m.assets).toEqual({ a: { objectKey: "o1", mimeType: "image/webp" }, b: { objectKey: "o1", mimeType: "image/webp" }, c: { objectKey: "o0", mimeType: "image/png" } });
    expect(withSlotAsset(m, ["a", "b"], null).assets).toEqual({ c: { objectKey: "o0", mimeType: "image/png" } });
  });
});
