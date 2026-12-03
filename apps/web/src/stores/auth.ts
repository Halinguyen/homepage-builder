import type { AuthUser, LogoutResponse } from "@wp/contracts";
import { create } from "zustand";
import { api, BASE_URL } from "@/lib/api";

type Status = "idle" | "loading" | "authenticated" | "unauthenticated";

interface AuthState {
  user: AuthUser | null;
  status: Status;
  /** Khôi phục phiên (GET /auth/profile). Không ném lỗi; thất bại → unauthenticated. */
  restoreSession: () => Promise<void>;
  /** Chuyển trình duyệt sang API rồi sang VLIVE IAM; xong IAM đưa về `returnTo` trong FE. */
  login: (returnTo?: string) => void;
  /** Xoá phiên ở API rồi (nếu có `logoutUrl`) sang IAM để kết thúc phiên SSO. */
  logout: () => Promise<void>;
  clear: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "idle",

  restoreSession: async () => {
    set({ status: "loading" });
    try {
      const user = await api<AuthUser>("/auth/profile");
      set({ user, status: "authenticated" });
    } catch {
      set({ user: null, status: "unauthenticated" });
    }
  },

  login: (returnTo = "/") => {
    // Điều hướng cả trang sang API (khác origin) để API chuyển tiếp sang IAM; không phải route của Next.
    window.location.assign(`${BASE_URL}/auth/login?return_to=${encodeURIComponent(returnTo)}`);
  },

  logout: async () => {
    let logoutUrl: string | undefined;
    try {
      logoutUrl = (await api<LogoutResponse>("/auth/logout", { method: "POST", body: {} })).logoutUrl;
    } finally {
      set({ user: null, status: "unauthenticated" });
    }
    if (logoutUrl) window.location.assign(logoutUrl);
  },

  clear: () => set({ user: null, status: "unauthenticated" }),
}));
