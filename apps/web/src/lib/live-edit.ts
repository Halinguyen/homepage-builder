import type { BridgeSlot } from "@wp/live-edit-bridge";
import type { ProjectSlotsResponse, SlotView } from "@wp/contracts";

/**
 * `NEXT_PUBLIC_LIVE_EDIT_URLS="t030-giang-ho-ky-ngo=http://localhost:4130,t018-...=http://..."` -> map adapterKey -> URL.
 * Bỏ qua mục sai định dạng hoặc không phải http(s).
 */
export function parseLiveEditUrls(raw: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of (raw ?? "").split(",")) {
    const i = part.indexOf("=");
    if (i <= 0) continue;
    const key = part.slice(0, i).trim();
    const value = part.slice(i + 1).trim();
    try {
      const u = new URL(value);
      if (u.protocol === "http:" || u.protocol === "https:") out[key] = u.toString();
    } catch {
      // bỏ qua
    }
  }
  return out;
}

export const LIVE_EDIT_URLS = parseLiveEditUrls(process.env.NEXT_PUBLIC_LIVE_EDIT_URLS);

/** Mọi slot của project (trang -> section -> nhóm, khung, dùng chung, hiệu ứng) thành một danh sách. */
export function allSlots(data: ProjectSlotsResponse): SlotView[] {
  return [
    ...data.pages.flatMap((p) => p.sections.flatMap((s) => s.groups.flatMap((g) => g.slots))),
    ...data.layout.flatMap((b) => b.slots),
    ...data.shared,
    ...data.effects,
  ];
}

/**
 * `role` để bridge gắn nhãn "Ảnh dự phòng" cho slot `fallback` (ảnh hiện khi API trống/lỗi);
 * `groupId`/`groupSize` để bridge tô sáng cả nhóm đã gộp và ghi "(nhóm ×N)" trên nhãn.
 */
export const toBridgeSlots = (slots: SlotView[]): BridgeSlot[] =>
  slots.map((s) => ({
    key: s.key,
    name: s.name,
    file: s.file,
    kind: s.kind,
    role: s.role,
    ...(s.mergedGroup ? { groupId: s.mergedGroup.id, groupSize: s.mergedGroup.size } : {}),
  }));

/** Slot đã thay -> URL ảnh thay (presigned) để trang hiển thị ngay. */
export function overridesOf(slots: SlotView[]): Record<string, string> {
  return Object.fromEntries(slots.filter((s) => s.current).map((s) => [s.key, s.current!.url]));
}
