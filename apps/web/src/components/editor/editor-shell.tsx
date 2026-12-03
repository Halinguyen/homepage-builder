"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, Rocket, Save, Eye, MousePointerClick } from "lucide-react";
import { toast } from "sonner";
import { Can } from "@/components/auth/auth-guard";
import { UserMenu } from "@/components/layout/user-menu";
import { Badge, Button } from "@/components/ui/primitives";
import { useCreateDeployment } from "@/features/deployments/hooks";
import { useJob } from "@/features/jobs/hooks";
import { useManifestEditor } from "@/features/manifest/use-manifest-editor";
import { usePreviewSession, useStartPreview, useStopPreview } from "@/features/preview/hooks";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";
import { isJobTerminal } from "@/lib/poll";
import { previewInProgressMessage, previewInProgressOf } from "@/lib/preview-conflict";
import { MANIFEST_SECTIONS, SECTION_LABELS } from "@/lib/manifest-client";
import { useEditorUi } from "@/stores/editor-ui";
import { PreviewPanel } from "./preview-panel";
import { VersionHistory } from "./version-history";

/** Theo dõi một job tới trạng thái cuối và báo toast đúng một lần. */
function useJobToast(jobId: string | null, label: string) {
  const job = useJob(jobId);
  const notified = useRef<string | null>(null);
  const status = job.data?.status;
  useEffect(() => {
    if (!jobId || !isJobTerminal(status) || notified.current === jobId) return;
    notified.current = jobId;
    if (status === "SUCCEEDED") toast.success(`${label} hoàn tất`);
    else if (status === "FAILED") toast.error(`${label} thất bại: ${job.data?.errorMessage ?? "lỗi không rõ"}`);
  }, [jobId, status, label, job.data?.errorMessage]);
  return job.data;
}

export function EditorShell({ children }: { children: ReactNode }) {
  const { projectId } = useParams<{ projectId: string }>();
  const pathname = usePathname();
  const ed = useManifestEditor(projectId);
  const previewOpen = useEditorUi((s) => s.previewOpen);
  // Màn sửa trực tiếp tự là preview: dùng hết bề ngang, không mở thêm khung preview bên cạnh.
  const visual = pathname === `/editor/${projectId}/visual`;
  const showPreview = previewOpen && !visual;
  const setPreviewOpen = useEditorUi((s) => s.setPreviewOpen);

  const startPreview = useStartPreview(projectId);
  const stopPreview = useStopPreview(projectId);
  const deploy = useCreateDeployment(projectId);

  const [previewJobId, setPreviewJobId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [deployJobId, setDeployJobId] = useState<string | null>(null);

  const previewJob = useJobToast(previewJobId, "Dựng preview");
  const deployJob = useJobToast(deployJobId, "Deploy");
  const session = usePreviewSession(projectId, sessionId);

  const hasManifest = ed.serverVersion > 0;
  const blocked = ed.dirty || ed.saving || !hasManifest;
  const blockedReason = !hasManifest ? "Chưa có phiên bản manifest" : ed.dirty ? "Lưu thay đổi trước" : undefined;

  const runPreview = () =>
    startPreview.mutate(ed.serverVersion, {
      onSuccess: (r) => {
        setPreviewJobId(r.jobId);
        setSessionId(r.previewSessionId ?? null);
        setPreviewOpen(true);
      },
      onError: (e) => {
        // Bấm trùng: API trả 409 kèm job/phiên đang chạy -> theo dõi tiếp bản đó, không báo lỗi chung.
        const running = previewInProgressOf(e);
        if (!running) return void toast.error(e instanceof ApiError ? e.message : "Không bắt đầu được preview");
        toast.info(previewInProgressMessage(running));
        if (running.jobId) setPreviewJobId(running.jobId);
        if (running.previewSessionId) setSessionId(running.previewSessionId);
        setPreviewOpen(true);
      },
    });

  const runDeploy = () => {
    if (!window.confirm(`Deploy manifest v${ed.serverVersion} lên production?`)) return;
    deploy.mutate(ed.serverVersion, {
      onSuccess: (r) => setDeployJobId(r.jobId),
      onError: (e) => toast.error(e instanceof ApiError ? e.message : "Không bắt đầu được deploy"),
    });
  };

  const saveLabel = ed.saving ? "Đang lưu..." : ed.dirty ? "Chưa lưu thay đổi" : hasManifest ? `Đã lưu v${ed.serverVersion}` : "Chưa có phiên bản";

  return (
    <div className="flex h-screen flex-col">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-card px-4">
        <Link href="/dashboard/projects" aria-label="Về danh sách project" className="rounded p-1 hover:bg-muted">
          <ArrowLeft className="size-4" />
        </Link>
        <h1 className="truncate text-sm font-semibold">{ed.project.data?.name ?? "Đang tải..."}</h1>
        {ed.project.data && <Badge>{ed.project.data.status}</Badge>}
        <span className={cn("text-xs", ed.dirty ? "text-amber-600" : "text-muted-foreground")} aria-live="polite">
          {saveLabel}
        </span>

        <div className="ml-auto flex items-center gap-2">
          {deployJob && !isJobTerminal(deployJob.status) && <Badge kind="info">Deploy {deployJob.progress}%</Badge>}
          <Can action="update">
            <Button variant="outline" disabled={!ed.dirty || ed.saving || !ed.composedOk} onClick={() => void ed.save()}>
              <Save className="size-4" /> Lưu
            </Button>
          </Can>
          <Can action="preview">
            <Button variant="outline" disabled={blocked || startPreview.isPending} title={blockedReason} onClick={runPreview}>
              <Eye className="size-4" /> Preview
            </Button>
          </Can>
          <Can action="deploy">
            <Button disabled={blocked || deploy.isPending} title={blockedReason} onClick={runDeploy}>
              <Rocket className="size-4" /> Deploy
            </Button>
          </Can>
          <Button variant="ghost" onClick={() => setPreviewOpen(!previewOpen)}>
            {previewOpen ? "Ẩn preview" : "Hiện preview"}
          </Button>
          <UserMenu />
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <nav aria-label="Phần cần sửa" className="w-52 shrink-0 overflow-y-auto border-r border-border bg-card p-3">
          <Link
            href={`/editor/${projectId}/visual`}
            className={cn("mb-2 flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted", visual && "bg-muted font-medium")}
          >
            <MousePointerClick className="size-4" aria-hidden />
            Sửa trực tiếp
          </Link>
          <ul className="space-y-1">
            {MANIFEST_SECTIONS.map((s) => {
              const href = `/editor/${projectId}/${s}`;
              return (
                <li key={s}>
                  <Link
                    href={href}
                    className={cn("flex items-center justify-between rounded-md px-3 py-2 text-sm hover:bg-muted", pathname === href && "bg-muted font-medium")}
                  >
                    {SECTION_LABELS[s]}
                    {ed.drafts[s] !== undefined && <span className="size-2 rounded-full bg-amber-500" aria-label="Có thay đổi chưa lưu" />}
                  </Link>
                </li>
              );
            })}
          </ul>
          <VersionHistory projectId={projectId} />
        </nav>

        <main className={cn("min-w-0 overflow-y-auto p-4", showPreview ? "w-[44%] shrink-0 border-r border-border" : "flex-1")}>{children}</main>

        {showPreview && (
          <section aria-label="Preview" className="min-w-0 flex-1">
            <PreviewPanel
              job={previewJob}
              session={session.data}
              starting={startPreview.isPending}
              sampleData={!!ed.project.data && !ed.project.data.gameId}
              onStop={sessionId ? () => stopPreview.mutate(sessionId, { onSuccess: () => void session.refetch() }) : undefined}
            />
          </section>
        )}
      </div>
    </div>
  );
}
