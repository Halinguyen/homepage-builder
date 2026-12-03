import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { EditorShell } from "@/components/editor/editor-shell";

export default function EditorLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <EditorShell>{children}</EditorShell>
    </AuthGuard>
  );
}
