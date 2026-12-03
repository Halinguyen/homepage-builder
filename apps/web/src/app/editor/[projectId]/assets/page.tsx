"use client";

import { useParams } from "next/navigation";
import { usePagePermission } from "@/components/auth/auth-guard";
import { SectionEditor } from "@/components/editor/section-editor";
import { SlotBrowser } from "@/components/editor/slot-browser";

export default function Page() {
  const { projectId } = useParams<{ projectId: string }>();
  // Chỉ để ẩn/hiện nút; API kiểm lại quyền `project:update` khi upload và lưu manifest.
  const canEdit = usePagePermission().update === true;
  return (
    <div className="space-y-6">
      <SlotBrowser projectId={projectId} canEdit={canEdit} />
      <details>
        <summary className="cursor-pointer text-sm text-muted-foreground">Sửa JSON phần assets của manifest (nâng cao)</summary>
        <div className="mt-3">
          <SectionEditor projectId={projectId} section="assets" />
        </div>
      </details>
    </div>
  );
}
