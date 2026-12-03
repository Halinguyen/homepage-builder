"use client";

import { Monitor, Smartphone, Tablet } from "lucide-react";
import type { JobDto, PreviewSessionDto } from "@wp/contracts";
import { Badge, Button } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";
import { VIEWPORT_WIDTH, useEditorUi, type Viewport } from "@/stores/editor-ui";

const VIEWPORTS: { id: Viewport; icon: typeof Monitor; label: string }[] = [
  { id: "desktop", icon: Monitor, label: "Desktop" },
  { id: "tablet", icon: Tablet, label: "Tablet" },
  { id: "mobile", icon: Smartphone, label: "Mobile" },
];

export function PreviewPanel({
  job,
  session,
  starting,
  onStop,
  sampleData = false,
}: {
  job: JobDto | undefined;
  session: PreviewSessionDto | undefined;
  starting: boolean;
  onStop?: () => void;
  /** Project chưa gắn game: preview build với NEXT_PUBLIC_API_MODE=mock (dữ liệu mẫu của template). */
  sampleData?: boolean;
}) {
  const viewport = useEditorUi((s) => s.viewport);
  const setViewport = useEditorUi((s) => s.setViewport);

  const ready = session?.status === "READY" && !!session.previewUrl;
  const failed = job?.status === "FAILED" || session?.status === "FAILED";

  return (
    <div className="flex h-full min-w-0 flex-col">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-center gap-1">
          {VIEWPORTS.map(({ id, icon: Icon, label }) => (
            <Button
              key={id}
              variant={viewport === id ? "outline" : "ghost"}
              aria-label={label}
              aria-pressed={viewport === id}
              onClick={() => setViewport(id)}
            >
              <Icon className="size-4" />
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {sampleData && (
            <span title="Project chưa gắn game trên VPlay Hub: preview hiển thị dữ liệu mẫu của template, không phải dữ liệu thật.">
              <Badge kind="info">Dữ liệu mẫu</Badge>
            </span>
          )}
          {session && <Badge kind={ready ? "good" : failed ? "bad" : "info"}>{session.status}</Badge>}
          {ready && onStop && (
            <Button variant="ghost" onClick={onStop}>
              Dừng preview
            </Button>
          )}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 items-start justify-center overflow-auto bg-muted p-4">
        {ready ? (
          // Preview chạy ở origin riêng (subdomain khác dashboard, KIEN_TRUC 10.5 và 14.4) nên cookie phiên
          // của dashboard không tới được. Sandbox ở mức tối thiểu để site chạy: `allow-scripts` cho JS của site,
          // `allow-same-origin` chỉ có nghĩa với origin của preview (không phải dashboard). Không cấp
          // allow-top-navigation, allow-popups, allow-forms, allow-modals.
          <iframe
            title="Preview website"
            src={session.previewUrl ?? undefined}
            sandbox="allow-scripts allow-same-origin"
            referrerPolicy="no-referrer"
            style={{ width: VIEWPORT_WIDTH[viewport] }}
            className={cn("h-full min-h-[480px] rounded-md border border-border bg-white", viewport !== "desktop" && "shadow-lg")}
          />
        ) : (
          <div className="mt-16 max-w-xs text-center text-sm text-muted-foreground">
            {starting || (job && !failed) ? (
              <>
                <p className="mb-2 font-medium text-foreground">Đang dựng preview...</p>
                {job && (
                  <div aria-label="Tiến độ" className="h-2 w-full overflow-hidden rounded bg-border">
                    <div className="h-full bg-primary transition-all" style={{ width: `${job.progress}%` }} />
                  </div>
                )}
                {job && (
                  <p className="mt-1 text-xs">
                    {job.status} · {job.progress}%
                  </p>
                )}
              </>
            ) : failed ? (
              <p className="text-destructive">{job?.errorMessage ?? "Dựng preview thất bại"}</p>
            ) : (
              <p>Lưu manifest rồi bấm "Preview" để xem website.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
