import { describe, expect, it } from "vitest";
import { overridesOf, parseLiveEditUrls, toBridgeSlots } from "./live-edit";

describe("live edit", () => {
  it("đọc cấu hình adapterKey=URL, bỏ mục sai", () => {
    expect(parseLiveEditUrls(" t030-a=http://localhost:4130 , x=javascript:alert(1),y,=http://z ,t018-b=https://p.vn/")).toEqual({
      "t030-a": "http://localhost:4130/",
      "t018-b": "https://p.vn/",
    });
    expect(parseLiveEditUrls(undefined)).toEqual({});
  });

  it("chỉ slot đã thay mới có ảnh thay thế", () => {
    const base = { kind: "image" as const, file: "assets/a.png", role: null };
    const slots = [
      { ...base, key: "a", name: "hero 01 - Nền hero", current: { url: "https://s/1", mimeType: "image/png", objectKey: "o", assetId: null } },
      { ...base, key: "b", name: "shared 02 - Ảnh bài viết", role: "fallback", current: null },
      { ...base, key: "c", name: "hero 02 - Nút APK", current: null, mergedGroup: { id: "mg-1", name: "hero 02 - Nút APK (×3)", size: 3, slotKeys: ["c", "d", "e"], acceptedMime: ["image/png"] } },
    ] as never[];
    expect(overridesOf(slots)).toEqual({ a: "https://s/1" });
    expect(toBridgeSlots(slots)).toEqual([
      { key: "a", name: "hero 01 - Nền hero", file: "assets/a.png", kind: "image", role: null },
      { key: "b", name: "shared 02 - Ảnh bài viết", file: "assets/a.png", kind: "image", role: "fallback" },
      { key: "c", name: "hero 02 - Nút APK", file: "assets/a.png", kind: "image", role: null, groupId: "mg-1", groupSize: 3 },
    ]);
  });
});
