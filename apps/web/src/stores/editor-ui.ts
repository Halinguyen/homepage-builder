import type { ManifestProblem } from "@wp/manifest";
import { create } from "zustand";
import type { ManifestSection } from "@/lib/manifest-client";

export type Viewport = "desktop" | "tablet" | "mobile";

export const VIEWPORT_WIDTH: Record<Viewport, string> = { desktop: "100%", tablet: "768px", mobile: "390px" };

/**
 * CHỈ trạng thái UI tạm thời (KIEN_TRUC 14.2): viewport, panel, bản nháp chưa lưu và lỗi của lần lưu gần nhất.
 * Không copy server state (project, manifest, preview) vào đây; những thứ đó ở TanStack Query.
 */
interface EditorUiState {
  viewport: Viewport;
  previewOpen: boolean;
  /** Bản nháp JSON chưa lưu: projectId → phần → text. */
  drafts: Record<string, Partial<Record<ManifestSection, string>>>;
  /** Vấn đề server trả về khi lưu (MANIFEST_INVALID), theo project. */
  serverProblems: Record<string, ManifestProblem[]>;
  /** Server báo version đã bị người khác đổi (409 VERSION_CONFLICT). */
  conflict: Record<string, boolean>;
  setViewport: (v: Viewport) => void;
  setPreviewOpen: (open: boolean) => void;
  setDraft: (projectId: string, section: ManifestSection, text: string) => void;
  clearDraft: (projectId: string, section?: ManifestSection) => void;
  setServerProblems: (projectId: string, problems: ManifestProblem[]) => void;
  setConflict: (projectId: string, conflict: boolean) => void;
}

export const useEditorUi = create<EditorUiState>((set) => ({
  viewport: "desktop",
  previewOpen: true,
  drafts: {},
  serverProblems: {},
  conflict: {},
  setViewport: (viewport) => set({ viewport }),
  setPreviewOpen: (previewOpen) => set({ previewOpen }),
  setDraft: (projectId, section, text) =>
    set((s) => ({ drafts: { ...s.drafts, [projectId]: { ...s.drafts[projectId], [section]: text } } })),
  clearDraft: (projectId, section) =>
    set((s) => {
      if (!section) {
        const { [projectId]: _removed, ...rest } = s.drafts;
        return { drafts: rest };
      }
      const { [section]: _s, ...left } = s.drafts[projectId] ?? {};
      return { drafts: { ...s.drafts, [projectId]: left } };
    }),
  setServerProblems: (projectId, problems) => set((s) => ({ serverProblems: { ...s.serverProblems, [projectId]: problems } })),
  setConflict: (projectId, conflict) => set((s) => ({ conflict: { ...s.conflict, [projectId]: conflict } })),
}));
