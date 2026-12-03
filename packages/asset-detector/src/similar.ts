import { createHash } from 'node:crypto';
import { orderSlotKeys, SIMILAR_SIZE_TOLERANCE_PX, type AssetMapSlot, type SimilarSlotGroup } from '@wp/contracts';

/**
 * Gom asset giống nhau (docs/architecture/asset-detection.md mục 8). Từ detector 0.7.0 **chỉ gom theo nội dung ảnh**:
 * kích thước gần nhau không còn đủ.
 *
 * Ứng viên: slot có đủ width/height, không phải video, không phải hiệu ứng, không phải favicon.
 * Cùng nhóm khi: cùng `kind`, cùng `role` (ảnh dự phòng `fallback` chỉ gom với nhau), bản PC/`all` và MB gom chung,
 * và **mọi cặp** thành viên (complete linkage, không bắc cầu) vừa chênh |Δw|, |Δh| ≤ tol, vừa cùng nội dung:
 *  - cùng SHA-256 (`contentHashOf`) -> nhóm `identical` (mặc định đã gộp; không xét kích thước);
 *  - hoặc `looksAlike` (pHash gần + khớp sau căn chỉnh, `visual.ts`) -> nhóm gợi ý `identical: false`.
 *
 * Thuật toán tất định:
 *  1. Trong mỗi phân vùng (kind, role), slot cùng hash nội dung (≥ 2) thành nhóm `identical`.
 *  2. Slot còn lại xếp theo (w, h, key). Lần lượt lấy slot chưa có nhóm làm hạt giống, duyệt các slot sau nó theo thứ tự,
 *     thêm slot nếu cùng nội dung và trong ngưỡng kích thước với MỌI thành viên hiện có. Nhóm ≥ 2 thì chốt.
 */
export function findSimilarGroups(
  slots: readonly AssetMapSlot[],
  contentHashOf: (slot: AssetMapSlot) => string | null | undefined,
  looksAlike: (a: AssetMapSlot, b: AssetMapSlot) => boolean,
  tol = SIMILAR_SIZE_TOLERANCE_PX,
): SimilarSlotGroup[] {
  const byKey = new Map(slots.map((s) => [s.key, s]));
  const partitions = new Map<string, AssetMapSlot[]>();
  for (const s of slots) {
    if (!isCandidate(s)) continue;
    const p = `${s.kind}|${s.role ?? ''}`;
    partitions.set(p, [...(partitions.get(p) ?? []), s]);
  }

  const groups: SimilarSlotGroup[] = [];
  for (const members of partitions.values()) {
    const byHash = new Map<string, AssetMapSlot[]>();
    for (const s of members) {
      const h = contentHashOf(s);
      if (h) byHash.set(h, [...(byHash.get(h) ?? []), s]);
    }
    const inIdentical = new Set<string>();
    for (const same of byHash.values()) {
      if (same.length < 2) continue;
      for (const s of same) inIdentical.add(s.key);
      groups.push(toGroup(same, true, byKey));
    }

    const rest = members
      .filter((s) => !inIdentical.has(s.key))
      .sort((a, b) => a.width! - b.width! || a.height! - b.height! || a.key.localeCompare(b.key, 'en', { numeric: true }));
    const assigned = new Set<string>();
    for (let i = 0; i < rest.length; i++) {
      const seed = rest[i]!;
      if (assigned.has(seed.key)) continue;
      const group = [seed];
      for (let j = i + 1; j < rest.length; j++) {
        const c = rest[j]!;
        if (assigned.has(c.key)) continue;
        if (group.every((m) => Math.abs(m.width! - c.width!) <= tol && Math.abs(m.height! - c.height!) <= tol && looksAlike(m, c))) group.push(c);
      }
      if (group.length < 2) continue;
      for (const m of group) assigned.add(m.key);
      groups.push(toGroup(group, false, byKey));
    }
  }
  // Thứ tự nhóm theo tên thành viên đầu (ổn định giữa các lần chạy).
  const rank = new Map(orderSlotKeys(groups.map((g) => g.slotKeys[0]!), byKey).map((k, i) => [k, i]));
  return groups.sort((a, b) => rank.get(a.slotKeys[0]!)! - rank.get(b.slotKeys[0]!)!);
}

function isCandidate(s: AssetMapSlot): boolean {
  if (!s.width || !s.height) return false;
  if (s.kind === 'video' || s.bucket === 'effect') return false;
  const base = s.file.split('/').at(-1) ?? s.file;
  if (s.block === 'document' || base.startsWith('favicon')) return false;
  return true;
}

function toGroup(members: AssetMapSlot[], identical: boolean, byKey: ReadonlyMap<string, AssetMapSlot>): SimilarSlotGroup {
  const slotKeys = orderSlotKeys(
    members.map((m) => m.key),
    byKey,
  );
  const ws = members.map((m) => m.width!);
  const hs = members.map((m) => m.height!);
  const id = `sg-${createHash('sha256').update([...slotKeys].sort().join('\n')).digest('hex').slice(0, 12)}`;
  return { id, slotKeys, identical, maxDelta: { w: Math.max(...ws) - Math.min(...ws), h: Math.max(...hs) - Math.min(...hs) } };
}
