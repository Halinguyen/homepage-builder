"use client";

import { useParams } from "next/navigation";
import { SectionEditor } from "@/components/editor/section-editor";

export default function Page() {
  const { projectId } = useParams<{ projectId: string }>();
  return <SectionEditor projectId={projectId} section="metadata" />;
}
