import { intersectAcceptedMime, slotGroupName, slotNameOf, type AssetMapSlot, type EffectiveSlotGroup } from '@wp/contracts';
import type { ManifestProblem, ProjectManifest } from '@wp/manifest';

type Assets = ProjectManifest['assets'];
const sig = (v: Assets[string] | undefined) => (v ? `${v.objectKey}|${v.mimeType}` : '');

/**
 * Thay ảnh một slot trong nhóm đã gộp = thay cho mọi thành viên (docs/architecture/asset-detection.md mục 8).
 *
 * So `next` với manifest trước (`prev`): trong mỗi nhóm, các thành viên có giá trị đổi phải đổi về CÙNG một giá trị (một ảnh,
 * hoặc cùng về ảnh gốc); giá trị đó được chép cho mọi thành viên. Đổi khác nhau trong cùng nhóm -> lỗi. Ảnh phải thuộc giao
 * `acceptedMime` của nhóm; không thì lỗi nêu rõ thành viên không nhận. Nhóm không có thành viên nào đổi thì giữ nguyên.
 */
export function propagateGroupAssets(
  prev: Assets,
  next: Assets,
  groups: readonly EffectiveSlotGroup[],
  slotByKey: ReadonlyMap<string, AssetMapSlot>,
): { assets: Assets; problems: ManifestProblem[] } {
  const assets: Assets = { ...next };
  const problems: ManifestProblem[] = [];
  for (const g of groups) {
    const members = g.slotKeys.map((k) => slotByKey.get(k)).filter((s): s is AssetMapSlot => !!s);
    const name = slotGroupName(slotNameOf(members[0] ?? { key: g.id }), g.slotKeys.length);
    const changed = g.slotKeys.filter((k) => sig(next[k]) !== sig(prev[k]));
    const values = new Set(changed.map((k) => sig(next[k])));
    if (values.size === 0) continue;
    if (values.size > 1) {
      problems.push({ path: `assets.${changed[0]}`, message: `Các slot trong nhóm "${name}" phải dùng cùng một ảnh` });
      continue;
    }
    const value = next[changed[0]!];
    if (value) {
      const accepted = intersectAcceptedMime(members);
      if (!accepted.includes(value.mimeType)) {
        const refusing = members.filter((s) => !s.acceptedMime.includes(value.mimeType)).map(slotNameOf);
        problems.push({
          path: `assets.${changed[0]}.mimeType`,
          message: `Ảnh ${value.mimeType} không dùng được cho nhóm "${name}": ${refusing.join(', ')} không nhận loại này. Nhóm chỉ nhận ${accepted.join(', ') || '(không có định dạng chung)'}`,
        });
        continue;
      }
    }
    for (const k of g.slotKeys) {
      if (value) assets[k] = { ...value };
      else delete assets[k];
    }
  }
  return { assets, problems };
}
