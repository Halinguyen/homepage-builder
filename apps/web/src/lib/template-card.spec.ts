import { describe, expect, it } from "vitest";
import { templateCode, templateInitial } from "./template-card";

describe("template-card", () => {
  it("lấy mã template từ adapterKey", () => {
    expect(templateCode("t030-giang-ho-ky-ngo")).toBe("t030");
    expect(templateCode("t029")).toBe("t029");
    expect(templateCode("example-template")).toBeNull();
    expect(templateCode("t0300-x")).toBeNull();
  });

  it("lấy chữ cái đầu, giữ dấu tiếng Việt", () => {
    expect(templateInitial("Giang Hồ Kỳ Ngộ")).toBe("G");
    expect(templateInitial("  điện ảnh")).toBe("Đ");
    expect(templateInitial("***")).toBe("?");
  });
});
