import { validateManifest, type ManifestProblem, type ProjectManifest } from "@wp/manifest";

export const MANIFEST_SECTIONS = ["assets", "content", "theme", "styles", "metadata"] as const;
export type ManifestSection = (typeof MANIFEST_SECTIONS)[number];

export const SECTION_LABELS: Record<ManifestSection, string> = {
  assets: "Asset",
  content: "Nội dung",
  theme: "Theme",
  styles: "CSS",
  metadata: "SEO / Metadata",
};

export type ParseResult = { ok: true; manifest: ProjectManifest } | { ok: false; problems: ManifestProblem[] };

/** Ghép manifest nền với các phần đang sửa (JSON text) rồi validate. Chỉ phần JSON hỏng mới báo lỗi cú pháp. */
export function composeManifest(base: unknown, drafts: Partial<Record<ManifestSection, string>>): ParseResult {
  const merged: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  const problems: ManifestProblem[] = [];
  for (const section of MANIFEST_SECTIONS) {
    const text = drafts[section];
    if (text === undefined) continue;
    try {
      merged[section] = JSON.parse(text);
    } catch (e) {
      problems.push({ path: section, message: `JSON không hợp lệ: ${(e as Error).message}` });
    }
  }
  if (problems.length > 0) return { ok: false, problems };
  const r = validateManifest(merged);
  return r.ok ? { ok: true, manifest: r.manifest } : { ok: false, problems: r.problems };
}

/** Manifest khởi tạo cho project chưa có version nào. */
export function initialManifest(p: { projectId: string; repositoryId: string; commitSha: string }): unknown {
  return {
    schemaVersion: 1,
    projectId: p.projectId,
    source: { repositoryId: p.repositoryId, commitSha: p.commitSha },
    assets: {},
    content: {},
    theme: { colors: {} },
    styles: { customCss: "" },
    metadata: {},
  };
}

export const sectionText = (manifest: unknown, section: ManifestSection): string =>
  JSON.stringify((manifest as Record<string, unknown> | undefined)?.[section] ?? {}, null, 2);
