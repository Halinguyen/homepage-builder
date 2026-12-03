"use client";

import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/primitives";
import { useAuthStore } from "@/stores/auth";

export function UserMenu() {
  const { user, logout } = useAuthStore();
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-muted-foreground">{user?.name || user?.email}</span>
      <Button variant="outline" onClick={() => void logout()}>
        <LogOut className="size-4" /> Đăng xuất
      </Button>
    </div>
  );
}
