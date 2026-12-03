import { describe, expect, it } from "vitest";
import { createProjectSchema, createRepositorySchema } from "@wp/contracts";
import { configureZodVi } from "./zod-vi";

configureZodVi();

// Lỗi đầu tiên của mỗi trường, giống cách zodResolver (react-hook-form) hiển thị.
const messages = (r: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) => {
  const out: Record<string, string> = {};
  for (const i of r.error?.issues ?? []) out[i.path.join(".")] ??= i.message;
  return out;
};

describe("zod-vi", () => {
  it("form repository báo lỗi tiếng Việt", () => {
    const m = messages(createRepositorySchema.safeParse({ name: "", provider: "github", remoteUrl: "abc" }));
    expect(m.name).toBe("Không được để trống");
    expect(m.remoteUrl).toBe("URL không hợp lệ");
  });

  it("giữ message riêng của schema", () => {
    const m = messages(createRepositorySchema.safeParse({ name: "x", provider: "github", remoteUrl: "http://example.com/r.git" }));
    expect(m.remoteUrl).toBe("Chỉ nhận https://");
  });

  it("form project báo thiếu template", () => {
    const m = messages(createProjectSchema.safeParse({ name: "x" }));
    expect(m.templateId).toBe("Bắt buộc nhập hoặc chọn");
  });

  it("giới hạn độ dài", () => {
    const m = messages(createRepositorySchema.safeParse({ name: "a".repeat(121), provider: "github", remoteUrl: "https://e.com/r.git" }));
    expect(m.name).toBe("Tối đa 120 ký tự");
  });
});
