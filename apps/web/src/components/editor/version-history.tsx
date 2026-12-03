"use client";

import { Badge, Skeleton } from "@/components/ui/primitives";
import { useManifestHistory } from "@/features/manifest/hooks";

export function VersionHistory({ projectId }: { projectId: string }) {
  const history = useManifestHistory(projectId);

  return (
    <section aria-label="Lịch sử phiên bản" className="mt-6">
      <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Lịch sử</h3>
      {history.isLoading && <Skeleton className="h-16" />}
      {history.isError && <p className="text-xs text-destructive">{history.error.message}</p>}
      {history.data?.length === 0 && <p className="text-xs text-muted-foreground">Chưa có phiên bản.</p>}
      <ul className="space-y-1">
        {history.data?.map((v, i) => (
          <li key={v.id} className="flex items-center justify-between rounded px-2 py-1 text-xs hover:bg-muted">
            <span>
              v{v.version} · {new Date(v.createdAt).toLocaleString("vi-VN")}
            </span>
            {i === 0 && <Badge kind="good">mới nhất</Badge>}
          </li>
        ))}
      </ul>
    </section>
  );
}
