export const qk = {
  projects: ["projects"] as const,
  hubGames: ["hub", "games"] as const,
  project: (id: string) => ["projects", id] as const,
  repositories: ["repositories"] as const,
  templates: ["templates"] as const,
  templateCapabilities: (templateId: string) => ["templates", templateId, "capabilities"] as const,
  manifest: (projectId: string) => ["projects", projectId, "manifest"] as const,
  manifests: (projectId: string) => ["projects", projectId, "manifests"] as const,
  /** Mọi biến thể lọc của /slots nằm dưới khoá này: invalidate một lần là đủ. */
  slotsAll: (projectId: string) => ["projects", projectId, "slots"] as const,
  slots: (projectId: string, filter: { page?: string; kind?: string }) => ["projects", projectId, "slots", filter] as const,
  job: (jobId: string) => ["jobs", jobId] as const,
  /** Sinh ảnh AI: lịch sử theo slot và từng generation. */
  generationsAll: (projectId: string) => ["projects", projectId, "generations"] as const,
  generations: (projectId: string, assetKey: string) => ["projects", projectId, "generations", "slot", assetKey] as const,
  generation: (projectId: string, id: string) => ["projects", projectId, "generations", "one", id] as const,
  previewSession: (projectId: string, sid: string) => ["projects", projectId, "preview", sid] as const,
  deployments: (projectId: string) => ["projects", projectId, "deployments"] as const,
};
