import { redirect } from "next/navigation";

export default async function EditorIndex({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  redirect(`/editor/${projectId}/content`);
}
