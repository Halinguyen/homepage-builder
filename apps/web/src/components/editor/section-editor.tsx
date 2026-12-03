"use client";

import { useMemo, type ReactNode } from "react";
import { toast } from "sonner";
import { Can } from "@/components/auth/auth-guard";
import { Badge, Button, Card, ErrorState, Skeleton, Textarea } from "@/components/ui/primitives";
import { useManifestEditor } from "@/features/manifest/use-manifest-editor";
import { useCloneProject } from "@/features/projects/hooks";
import { ApiError } from "@/lib/api";
import { SECTION_LABELS, sectionText, type ManifestSection } from "@/lib/manifest-client";
import { useEditorUi } from "@/stores/editor-ui";

const HINTS: Record<ManifestSection, string> = {
  assets: '{ "home.logo": { "objectKey": "projects/<id>/assets/logo.webp", "mimeType": "image/webp" } }',
  content: '{ "home.title": { "value": "Tiêu đề" } }',
  theme: '{ "colors": { "primary": "#D97706" }, "fontFamily": "Inter" }',
  styles: '{ "customCss": ".hero-title { letter-spacing: 0.02em; }" }',
  metadata: '{ "home": { "title": "Trang chủ", "description": "..." } }',
};

/**
 * Editor JSON của một phần manifest. Base dùng textarea; Monaco sẽ được lazy-load ở màn CSS sau
 * (KIEN_TRUC 5.2), không đưa vào bundle mặc định.
 */
export function SectionEditor({ projectId, section, children }: { projectId: string; section: ManifestSection; children?: ReactNode }) {
  const ed = useManifestEditor(projectId);
  const clone = useCloneProject(projectId);
  const setDraft = useEditorUi((s) => s.setDraft);
  const clearDraft = useEditorUi((s) => s.clearDraft);

  const draft = ed.drafts[section];
  const serverText = useMemo(() => (ed.base ? sectionText(ed.base, section) : ""), [ed.base, section]);
  const value = draft ?? serverText;

  const problems = [...ed.localProblems, ...ed.serverProblems].filter((p) => p.path === section || p.path.startsWith(`${section}.`));

  if (ed.project.isLoading || ed.manifest.isLoading) return <Skeleton className="h-64" />;
  if (ed.project.isError) return <ErrorState message={ed.project.error.message} onRetry={() => void ed.project.refetch()} />;
  if (ed.manifest.isError) return <ErrorState message={ed.manifest.error.message} onRetry={() => void ed.manifest.refetch()} />;

  if (ed.needsClone) {
    return (
      <Card className="space-y-3">
        <p className="font-medium">Project chưa clone source</p>
        <p className="text-sm text-muted-foreground">Cần clone và pin commit SHA trước khi tạo manifest.</p>
        <Can action="update">
          <Button
            disabled={clone.isPending}
            onClick={() =>
              clone.mutate(undefined, {
                onSuccess: (r) => toast.success(`Đã xếp job clone (${r.jobId.slice(0, 8)})`),
                onError: (e) => toast.error(e instanceof ApiError ? e.message : "Không clone được"),
              })
            }
          >
            {clone.isPending ? "Đang gửi..." : "Clone source"}
          </Button>
        </Can>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{SECTION_LABELS[section]}</h2>
        <div className="flex items-center gap-2">
          {draft !== undefined && <Badge kind="warn">Chưa lưu</Badge>}
          {draft !== undefined && (
            <Button variant="ghost" onClick={() => clearDraft(projectId, section)}>
              Bỏ thay đổi
            </Button>
          )}
        </div>
      </div>

      {ed.conflict && (
        <div role="alert" className="space-y-2 rounded-md border border-amber-500/50 bg-amber-500/10 p-3 text-sm">
          <p>Manifest đã được người khác lưu phiên bản mới hơn (VERSION_CONFLICT).</p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => void ed.resolveConflict(true)}>
              Lấy bản mới, giữ nháp của tôi
            </Button>
            <Button variant="outline" onClick={() => void ed.resolveConflict(false)}>
              Bỏ nháp, dùng bản mới
            </Button>
          </div>
        </div>
      )}

      {children}
      {children && <p className="pt-2 text-sm font-medium">JSON</p>}

      <Textarea
        aria-label={`JSON phần ${SECTION_LABELS[section]}`}
        rows={18}
        spellCheck={false}
        value={value}
        placeholder={HINTS[section]}
        onChange={(e) => setDraft(projectId, section, e.target.value)}
      />

      {problems.length > 0 && (
        <ul role="alert" className="space-y-1 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm">
          {problems.map((p, i) => (
            <li key={`${p.path}-${i}`}>
              <code className="font-mono text-xs">{p.path || "manifest"}</code>: {p.message}
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-muted-foreground">Phiên bản hiện tại: v{ed.serverVersion}. Lưu bằng nút "Lưu" ở thanh trên.</p>
    </div>
  );
}
