"use client";

import { ErrorCodes } from "@wp/contracts";
import type { ManifestProblem } from "@wp/manifest";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { toast } from "sonner";
import { ApiError, isVersionConflict } from "@/lib/api";
import { composeManifest, initialManifest, type ManifestSection } from "@/lib/manifest-client";
import { useEditorUi } from "@/stores/editor-ui";
import { useProject } from "../projects/hooks";
import { qk } from "../query-keys";
import { useTemplates } from "../templates/hooks";
import { useManifest, useSaveManifest } from "./hooks";

const NO_DRAFTS: Partial<Record<ManifestSection, string>> = {};

/**
 * Gom server state (TanStack Query) với bản nháp (Zustand) thành một API cho editor.
 * Server state không bị sao chép vào Zustand: `base` luôn tính lại từ query.
 */
export function useManifestEditor(projectId: string) {
  const qc = useQueryClient();
  const project = useProject(projectId);
  const templates = useTemplates();
  const manifest = useManifest(projectId);
  const saveMutation = useSaveManifest(projectId);

  const drafts = useEditorUi((s) => s.drafts[projectId]) ?? NO_DRAFTS;
  const serverProblems = useEditorUi((s) => s.serverProblems[projectId]);
  const conflict = useEditorUi((s) => s.conflict[projectId]) ?? false;
  const { clearDraft, setServerProblems, setConflict } = useEditorUi.getState();

  const serverVersion = manifest.data?.version ?? 0;
  const template = templates.data?.find((t) => t.id === project.data?.templateId);
  const commitSha = project.data?.sourceCommitSha;

  /** Manifest nền: bản server, hoặc bản khởi tạo nếu project đã clone mà chưa có version. */
  const base = useMemo<unknown>(() => {
    if (manifest.data) return manifest.data.manifest;
    if (commitSha && template) return initialManifest({ projectId, repositoryId: template.repositoryId, commitSha });
    return undefined;
  }, [manifest.data, commitSha, template, projectId]);

  const dirty = Object.keys(drafts).length > 0;
  const composed = useMemo(() => (base ? composeManifest(base, drafts) : undefined), [base, drafts]);
  const localProblems: ManifestProblem[] = composed && !composed.ok ? composed.problems : [];

  const save = useCallback(async (): Promise<boolean> => {
    if (!base || !composed) return false;
    if (!composed.ok) {
      toast.error("Manifest chưa hợp lệ, sửa lỗi trước khi lưu");
      return false;
    }
    setServerProblems(projectId, []);
    try {
      const saved = await saveMutation.mutateAsync({ expectedVersion: serverVersion, manifest: composed.manifest });
      clearDraft(projectId);
      setConflict(projectId, false);
      toast.success(`Đã lưu phiên bản ${saved.version}`);
      return true;
    } catch (e) {
      if (isVersionConflict(e)) {
        setConflict(projectId, true);
        toast.error("Manifest đã được người khác thay đổi");
      } else if (e instanceof ApiError && e.code === ErrorCodes.ManifestInvalid) {
        const details = e.details as { problems?: ManifestProblem[] } | undefined;
        setServerProblems(projectId, details?.problems ?? [{ path: "", message: e.message }]);
        toast.error("Server từ chối manifest");
      } else {
        toast.error(e instanceof ApiError ? e.message : "Lưu thất bại");
      }
      return false;
    }
  }, [base, composed, projectId, saveMutation, serverVersion, clearDraft, setConflict, setServerProblems]);

  /** Sau xung đột: lấy bản mới nhất; `keepDrafts` giữ nháp để lưu chồng lên bản mới. */
  const resolveConflict = useCallback(
    async (keepDrafts: boolean) => {
      await qc.invalidateQueries({ queryKey: qk.manifest(projectId) });
      if (!keepDrafts) clearDraft(projectId);
      setConflict(projectId, false);
    },
    [qc, projectId, clearDraft, setConflict],
  );

  return {
    project,
    manifest,
    base,
    serverVersion,
    drafts,
    dirty,
    localProblems,
    composedOk: composed?.ok === true,
    serverProblems: serverProblems ?? [],
    conflict,
    saving: saveMutation.isPending,
    save,
    resolveConflict,
    needsClone: project.data !== undefined && !commitSha,
  };
}
