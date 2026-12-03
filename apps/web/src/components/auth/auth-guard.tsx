"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { resolvePagePermission, type PagePermission } from "@/lib/permission/check";
import { useAuthStore } from "@/stores/auth";

const PagePermissionContext = createContext<PagePermission>({});

/** Quyền (action) của trang hiện tại. */
export const usePagePermission = () => useContext(PagePermissionContext);

/** Ẩn/hiện theo action: `<Can action="update"><Button/></Can>`. Chỉ để giao diện gọn, API vẫn kiểm tra lại. */
export function Can({ action, children }: { action: string; children: ReactNode }) {
  return usePagePermission()[action] ? <>{children}</> : null;
}

/** Guard cho layout cần đăng nhập: khôi phục phiên, nghe `auth:expired`, chặn route theo quyền. */
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, status, restoreSession, clear } = useAuthStore();

  useEffect(() => {
    if (status === "idle") void restoreSession();
  }, [status, restoreSession]);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/auth/login");
  }, [status, router]);

  // 401 ở bất kỳ API nào → api() phát `auth:expired`.
  useEffect(() => {
    const onExpired = () => {
      clear();
      router.replace("/auth/login?expired=1");
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, [clear, router]);

  const result = useMemo(() => (user ? resolvePagePermission(user, pathname) : null), [user, pathname]);

  if (!user || !result) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Đang tải...</div>;
  }

  if (!result.allowed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2">
        <h1 className="text-2xl font-semibold">403</h1>
        <p className="text-muted-foreground">Không có quyền</p>
      </div>
    );
  }

  return <PagePermissionContext.Provider value={result.actions}>{children}</PagePermissionContext.Provider>;
}
