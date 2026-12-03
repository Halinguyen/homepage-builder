"use client";

import { useParams } from "next/navigation";
import { SectionEditor } from "@/components/editor/section-editor";
import { ThemeColorsEditor } from "@/components/editor/theme-colors-editor";

export default function Page() {
  const { projectId } = useParams<{ projectId: string }>();
  return (
    <SectionEditor projectId={projectId} section="theme">
      <ThemeColorsEditor projectId={projectId} />
    </SectionEditor>
  );
}
