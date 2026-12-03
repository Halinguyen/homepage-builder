import { apiErrorSchema, ErrorCodes } from "@wp/contracts";

export const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    public details?: unknown,
    public requestId?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Đọc thân lỗi: dạng chuẩn `{error:{code,message,...}}`, dự phòng dạng mặc định của Nest (`message` chuỗi hoặc mảng). */
export function parseApiError(status: number, json: unknown, statusText = ""): ApiError {
  const std = apiErrorSchema.safeParse(json);
  if (std.success) {
    const e = std.data.error;
    return new ApiError(status, withStatusMessage(status, e.message), e.code, e.details, e.requestId);
  }
  const raw = (json as { message?: unknown } | null)?.message;
  const msg = Array.isArray(raw) ? String(raw[0] ?? "") : typeof raw === "string" ? raw : "";
  return new ApiError(status, withStatusMessage(status, msg || statusText || "Có lỗi xảy ra"));
}

/** 403 = thiếu quyền (không đăng xuất); 503 = IAM/hệ thống tạm thời lỗi (KIEN_TRUC 24.5). */
function withStatusMessage(status: number, message: string): string {
  if (status === 403) return "Không có quyền";
  if (status === 503) return "Hệ thống tạm thời lỗi, vui lòng thử lại";
  return message;
}

export const isApiError = (e: unknown, code?: string): e is ApiError =>
  e instanceof ApiError && (code === undefined || e.code === code);

export const isVersionConflict = (e: unknown) => isApiError(e, ErrorCodes.VersionConflict) || (e instanceof ApiError && e.status === 409);

interface Options {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
}

/**
 * Mọi request đi qua đây. Phiên nằm trong cookie HttpOnly do API đặt nên FE không cầm token:
 * chỉ gửi kèm cookie (`credentials: "include"`) và xử lý 401 tập trung.
 */
export async function api<T = unknown>(path: string, { method = "GET", body, signal }: Options = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      credentials: "include",
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    throw new ApiError(0, "Không kết nối được máy chủ");
  }

  if (!res.ok) {
    const json = await res.json().catch(() => null);
    // 401 = chưa đăng nhập / hết phiên / đã đăng xuất ở IAM. Riêng /auth/profile lúc mở trang
    // do store tự xử lý, không báo "hết hạn".
    if (res.status === 401 && path !== "/auth/profile" && typeof window !== "undefined") {
      window.dispatchEvent(new Event("auth:expired"));
    }
    throw parseApiError(res.status, json, res.statusText);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const apiGet = <T>(path: string, signal?: AbortSignal) => api<T>(path, { signal });
export const apiPost = <T>(path: string, body?: unknown) => api<T>(path, { method: "POST", body: body ?? {} });
export const apiPut = <T>(path: string, body: unknown) => api<T>(path, { method: "PUT", body });
export const apiDelete = <T = void>(path: string) => api<T>(path, { method: "DELETE" });
