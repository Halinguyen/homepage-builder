import type { SlotView } from "@wp/contracts";

/** Ảnh đặt vào slot: object key của asset READY trong project + MIME. */
export interface SlotAssetRef {
  objectKey: string;
  mimeType: string;
}

/** Dữ liệu kéo thả (dnd-kit) khi kéo một ảnh đã có trong project vào slot khác. */
export interface SlotDragData {
  fromKey: string;
  ref: SlotAssetRef;
  url: string;
}

const ext = (mime: string) => mime.split("/")[1] ?? mime;

type GroupAware = Pick<SlotView, "acceptedMime"> & { mergedGroup?: SlotView["mergedGroup"] };

/** Khoá sẽ nhận ảnh khi thay ảnh slot này: mọi thành viên nếu slot thuộc nhóm đã gộp. */
export const targetKeysOf = (slot: Pick<SlotView, "key"> & { mergedGroup?: SlotView["mergedGroup"] }): string[] => slot.mergedGroup?.slotKeys ?? [slot.key];

/** MIME nhận được: giao của cả nhóm nếu slot thuộc nhóm đã gộp. */
export const acceptedMimeOf = (slot: GroupAware): string[] => slot.mergedGroup?.acceptedMime ?? slot.acceptedMime;

const onlyAccepts = (slot: GroupAware) => `${slot.mergedGroup ? "Nhóm" : "Slot"} chỉ nhận ${acceptedMimeOf(slot).map(ext).join(", ") || "(không có định dạng chung)"}`;

/** Lý do slot (hoặc nhóm của nó) không nhận file này; null = nhận. FE chỉ báo sớm, API kiểm lại (signature, kích thước). */
export function rejectFileReason(slot: GroupAware, file: { type: string; size: number }): string | null {
  if (file.size <= 0) return "File rỗng";
  if (!file.type) return "Không xác định được loại file";
  if (!acceptedMimeOf(slot).includes(file.type)) return onlyAccepts(slot);
  return null;
}

/** Lý do slot (hoặc nhóm của nó) không nhận ảnh kéo từ slot khác; null = nhận. */
export function rejectRefReason(slot: Pick<SlotView, "key" | "acceptedMime" | "current"> & { mergedGroup?: SlotView["mergedGroup"] }, drag: SlotDragData): string | null {
  if (drag.fromKey === slot.key) return "Cùng slot";
  if (slot.current?.objectKey === drag.ref.objectKey) return "Slot đã dùng ảnh này";
  if (!acceptedMimeOf(slot).includes(drag.ref.mimeType)) return onlyAccepts(slot);
  return null;
}

/**
 * Manifest mới với `assets[key]` (một khoá hoặc mọi thành viên nhóm) đặt thành `ref` (null = bỏ ghi đè, dùng lại ảnh gốc của template).
 * Không sửa object đầu vào; các phần khác của manifest giữ nguyên.
 */
export function withSlotAsset(manifest: unknown, key: string | readonly string[], ref: SlotAssetRef | null): Record<string, unknown> {
  const m = { ...(manifest as Record<string, unknown>) };
  const assets = { ...(m.assets as Record<string, SlotAssetRef> | undefined) };
  for (const k of typeof key === "string" ? [key] : key) {
    if (ref) assets[k] = { objectKey: ref.objectKey, mimeType: ref.mimeType };
    else delete assets[k];
  }
  m.assets = assets;
  return m;
}
