"use client";

import { useParams } from "next/navigation";
import { usePagePermission } from "@/components/auth/auth-guard";
import { LiveEditor } from "@/components/editor/live-editor";

export default function Page() {
  const { projectId } = useParams<{ projectId: string }>();
  // Chỉ để ẩn/hiện thao tác; API kiểm lại quyền `project:update` khi upload và lưu manifest.
  const canEdit = usePagePermission().update === true;
  return <LiveEditor projectId={projectId} canEdit={canEdit} />;
}
