"use client";

import { manifestVersionSchema, slotGroupMutationResponseSchema, uploadSessionSchema, type ManifestVersionDto, type SlotView } from "@wp/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { ApiError, apiDelete, apiGet, apiPost, apiPut, isVersionConflict } from "@/lib/api";
import { initialManifest } from "@/lib/manifest-client";
import { rejectFileReason, targetKeysOf, withSlotAsset, type SlotAssetRef } from "@/lib/slot-assets";
import { useProject } from "../projects/hooks";
import { qk } from "../query-keys";
import { useTemplates } from "../templates/hooks";

/** Trạng thái đang xử lý của từng slot (hiện trên thẻ). */
export type SlotBusy = Record<string, string>;

const MAX_SAVE_ATTEMPTS = 3;

/**
 * Thay ảnh của slot: upload file (presigned PUT -> complete) hoặc dùng lại ảnh đã có, rồi lưu manifest version mới
 * chỉ đổi `assets[slot]`. Slot thuộc nhóm đã gộp (`slot.mergedGroup`) thì đổi cho mọi thành viên (API cũng tự chép cho cả nhóm).
 * Gặp xung đột version thì lấy bản mới nhất và áp lại thay đổi (chỉ các khoá này nên an toàn).
 */
export function useSlotActions(projectId: string) {
  const qc = useQueryClient();
  const project = useProject(projectId);
  const templates = useTemplates();
  const [busy, setBusy] = useState<SlotBusy>({});

  const mark = useCallback((keys: string | readonly string[], text: string | null) => {
    setBusy((b) => {
      const next = { ...b };
      for (const key of typeof keys === "string" ? [keys] : keys) {
        if (text) next[key] = text;
        else delete next[key];
      }
      return next;
    });
  }, []);

  /** Manifest hiện tại trên server, hoặc bản khởi tạo nếu project chưa có version nào. */
  const loadBase = useCallback(async (): Promise<{ version: number; manifest: unknown }> => {
    try {
      const cur = manifestVersionSchema.parse(await apiGet(`/api/v1/projects/${projectId}/manifest`));
      return { version: cur.version, manifest: cur.manifest };
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 404)) throw e;
      const p = project.data;
      const t = templates.data?.find((x) => x.id === p?.templateId);
      if (!p?.sourceCommitSha || !t) throw new Error("Project chưa clone xong, chưa lưu được manifest");
      return { version: 0, manifest: initialManifest({ projectId, repositoryId: t.repositoryId, commitSha: p.sourceCommitSha }) };
    }
  }, [projectId, project.data, templates.data]);

  const saveSlot = useCallback(
    async (key: string | readonly string[], ref: SlotAssetRef | null): Promise<ManifestVersionDto> => {
      for (let attempt = 1; ; attempt++) {
        const base = await loadBase();
        try {
          const saved = manifestVersionSchema.parse(
            await apiPut(`/api/v1/projects/${projectId}/manifest`, { expectedVersion: base.version, manifest: withSlotAsset(base.manifest, key, ref) }),
          );
          qc.setQueryData(qk.manifest(projectId), saved);
          void qc.invalidateQueries({ queryKey: qk.manifests(projectId) });
          await qc.invalidateQueries({ queryKey: qk.slotsAll(projectId) });
          return saved;
        } catch (e) {
          if (!isVersionConflict(e) || attempt >= MAX_SAVE_ATTEMPTS) throw e;
        }
      }
    },
    [projectId, qc, loadBase],
  );

  const run = useCallback(
    /** Chạy thao tác của một slot; lỗi đã báo bằng toast. Trả về true nếu thành công. */
    async (slot: SlotView, label: string, work: () => Promise<string>): Promise<boolean> => {
      const keys = targetKeysOf(slot);
      mark(keys, label);
      try {
        toast.success(await work());
        return true;
      } catch (e) {
        toast.error(`${slot.mergedGroup?.name ?? slot.name}: ${(e as Error).message}`);
        return false;
      } finally {
        mark(keys, null);
      }
    },
    [mark],
  );

  /** Upload file mới vào slot. */
  const replaceWithFile = useCallback(
    (slot: SlotView, file: File) => {
      const reason = rejectFileReason(slot, file);
      if (reason) {
        toast.error(`${slot.mergedGroup?.name ?? slot.name}: ${reason}`);
        return Promise.resolve(false);
      }
      const keys = targetKeysOf(slot);
      const label = slot.mergedGroup?.name ?? slot.name;
      return run(slot, "Đang tải lên…", async () => {
        const s = uploadSessionSchema.parse(
          await apiPost(`/api/v1/projects/${projectId}/assets/upload-session`, { assetKey: slot.key, filename: file.name, mimeType: file.type, sizeBytes: file.size }),
        );
        const put = await fetch(s.uploadUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file }).catch(() => null);
        if (!put?.ok) throw new Error("Tải file lên kho lưu trữ thất bại");
        mark(keys, "Đang kiểm tra…");
        await apiPost(`/api/v1/projects/${projectId}/assets/${s.assetId}/complete`);
        mark(keys, "Đang lưu…");
        const saved = await saveSlot(keys, { objectKey: s.objectKey, mimeType: file.type });
        return `Đã thay ${label} (manifest v${saved.version})`;
      });
    },
    [projectId, run, mark, saveSlot],
  );

  /** Gán ảnh đã có trong project (kéo từ slot khác); `null` = về ảnh gốc của template. */
  const assign = useCallback(
    (slot: SlotView, ref: SlotAssetRef | null) =>
      run(slot, "Đang lưu…", async () => {
        const label = slot.mergedGroup?.name ?? slot.name;
        const saved = await saveSlot(targetKeysOf(slot), ref);
        return ref ? `Đã thay ${label} (manifest v${saved.version})` : `${label} dùng lại ảnh gốc (manifest v${saved.version})`;
      }),
    [run, saveSlot],
  );

  return { busy, replaceWithFile, assign };
}

/**
 * Gộp / tách nhóm slot giống nhau (POST/DELETE /api/v1/projects/:id/slot-groups). Mỗi thao tác là một version manifest mới
 * do API tạo (không cần expectedVersion). Lỗi báo bằng toast; trả true nếu thành công.
 */
export function useSlotGroupActions(projectId: string) {
  const qc = useQueryClient();
  const [pending, setPending] = useState<string | null>(null);

  const call = useCallback(
    async (id: string, work: () => Promise<unknown>, done: string): Promise<boolean> => {
      setPending(id);
      try {
        const r = slotGroupMutationResponseSchema.parse(await work());
        toast.success(`${done} (manifest v${r.manifestVersion})`);
        void qc.invalidateQueries({ queryKey: qk.manifest(projectId) });
        void qc.invalidateQueries({ queryKey: qk.manifests(projectId) });
        await qc.invalidateQueries({ queryKey: qk.slotsAll(projectId) });
        return true;
      } catch (e) {
        toast.error((e as Error).message);
        return false;
      } finally {
        setPending(null);
      }
    },
    [projectId, qc],
  );

  const base = `/api/v1/projects/${projectId}/slot-groups`;
  return {
    /** id đang xử lý (gợi ý hoặc nhóm) để khoá nút. */
    pending,
    merge: (id: string, slotKeys: string[], name: string, suggestionId?: string) =>
      call(id, () => apiPost(base, { slotKeys, ...(suggestionId ? { suggestionId } : {}) }), `Đã gộp ${name}`),
    split: (groupId: string, name: string) => call(groupId, () => apiDelete(`${base}/${groupId}`), `Đã tách ${name}`),
    removeMember: (groupId: string, slot: Pick<SlotView, "key" | "name">) =>
      call(groupId, () => apiDelete(`${base}/${groupId}/slots/${encodeURIComponent(slot.key)}`), `Đã bỏ ${slot.name} khỏi nhóm`),
  };
}
