import type { ManifestDraft } from './manifest-draft.js';
import type { MergeResult, VerticalScore } from './group.js';
import type { RuntimeCapture } from './runtime/capture.js';
import type { DetectedAsset, DetectedColor, StaticDetection } from './types.js';

export interface AssetView {
  slotKey: string;
  file: string;
  kind: DetectedAsset['kind'];
  role: string | null;
  variant: DetectedAsset['variant'];
  size: string | null;
  group: string | null;
  method: DetectedAsset['placement']['method'];
  confidence: number;
  usedIn: string[];
  /** Toạ độ ở viewport pc trang chủ (nếu đã render). */
  pcTop: number | null;
}

export interface SectionView {
  name: string;
  page: string;
  top: number | null;
  assets: AssetView[];
  counts: Record<string, number>;
  colors: { value: string; token: string | null; contexts: string[] }[];
  renderedColors: { value: string; weight: number }[];
}

export interface GroupedReport {
  template: string;
  summary: Record<string, number | string>;
  sections: SectionView[];
  layout: Record<string, AssetView[]>;
  shared: AssetView[];
  cms: AssetView[];
  effects: AssetView[];
  fonts: AssetView[];
  unplaced: AssetView[];
  globalColors: { value: string; token: string | null; sections: string[] }[];
  externalVideos: StaticDetection['externalVideos'];
  iconLibraries: StaticDetection['iconLibraries'];
  inlineSvg: StaticDetection['inlineSvg'];
  runtime: null | {
    verticalScores: VerticalScore[];
    runtimeOnly: { url: string; kind: string; viewports: string[]; sections: string[] }[];
    notRendered: string[];
    disagreements: MergeResult['disagreements'];
  };
  manifest: { slots: number; themeTokens: number; problems: ManifestDraft['problems'] };
  warnings: string[];
}

const view = (a: DetectedAsset): AssetView => {
  const pc = a.runtime.find((r) => r.viewport === 'pc:/' && r.visible);
  return {
    slotKey: a.slotKey,
    file: a.file,
    kind: a.kind,
    role: a.apiFallback ? 'fallback' : a.role,
    variant: a.variant,
    size: a.width && a.height ? `${a.width}x${a.height}` : null,
    group: a.placement.group,
    method: a.placement.method,
    confidence: a.placement.confidence,
    usedIn: a.references.filter((r) => !r.sourceFile.includes('mocks')).map((r) => `${r.sourceFile}${r.match === 'pattern' ? ' (pattern)' : ''}`),
    pcTop: pc ? pc.top : null,
  };
};

const countKinds = (xs: AssetView[]) => xs.reduce<Record<string, number>>((o, a) => ((o[a.kind] = (o[a.kind] ?? 0) + 1), o), {});

function renderedColors(captures: RuntimeCapture[], section: string): { value: string; weight: number }[] {
  const w = new Map<string, number>();
  for (const cap of captures.filter((c) => c.viewportName === 'pc')) {
    for (const c of cap.colors) if (c.domSection === section) w.set(c.value, (w.get(c.value) ?? 0) + (c.prop === 'background-color' ? c.area : c.area / 10));
  }
  const total = [...w.values()].reduce((s, x) => s + x, 0) || 1;
  return [...w.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([value, x]) => ({ value, weight: Math.round((x / total) * 100) / 100 }));
}

export function buildReport(det: StaticDetection, assets: DetectedAsset[], draft: ManifestDraft, captures: RuntimeCapture[], merge: MergeResult | null, scores: VerticalScore[]): GroupedReport {
  const by = (bucket: DetectedAsset['placement']['bucket']) => assets.filter((a) => a.placement.bucket === bucket).map(view);

  const sectionNames = [...new Set(assets.filter((a) => a.placement.bucket === 'section').map((a) => a.placement.section!))];
  /** Toạ độ section ở pc và thứ tự trang đã chụp chứa nó (để sắp section theo trang rồi theo trục dọc). */
  const posOf = (name: string): { top: number; pageIndex: number } | null => {
    const pcs = captures.filter((c) => c.viewportName === 'pc');
    for (const [pageIndex, cap] of pcs.entries()) {
      const s = cap.sections.find((x) => x.name === name && x.visible);
      if (s) return { top: s.top, pageIndex };
    }
    return null;
  };
  const order = det.knownSections;
  const rank = (name: string) => {
    const p = posOf(name);
    return p ? p.pageIndex * 1e7 + p.top : 1e9 + order.indexOf(name);
  };
  const sections: SectionView[] = sectionNames
    .sort((a, b) => rank(a) - rank(b))
    .map((name) => {
      const list = assets.filter((a) => a.placement.section === name);
      const views = list.map(view).sort((a, b) => (a.pcTop ?? 1e9) - (b.pcTop ?? 1e9) || a.file.localeCompare(b.file));
      const colors = det.colors
        .filter((c) => c.sections.includes(name))
        .map((c: DetectedColor) => ({ value: c.value, token: c.token, contexts: [...new Set(c.usages.filter((u) => u.sections.includes(name)).map((u) => u.context))] }));
      return { name, page: list[0]?.placement.page ?? 'home', top: posOf(name)?.top ?? null, assets: views, counts: countKinds(views), colors, renderedColors: renderedColors(captures, name) };
    });

  const layout: Record<string, AssetView[]> = {};
  for (const a of assets.filter((x) => x.placement.bucket === 'layout')) (layout[a.placement.block ?? 'other'] ??= []).push(view(a));

  const runtimeOnly = new Map<string, { url: string; kind: string; viewports: Set<string>; sections: Set<string> }>();
  for (const r of merge?.runtimeOnly ?? []) {
    const e = runtimeOnly.get(r.url) ?? { url: r.url, kind: r.kind, viewports: new Set<string>(), sections: new Set<string>() };
    e.viewports.add(r.viewport);
    if (r.domSection ?? r.domBlock) e.sections.add((r.domSection ?? r.domBlock)!);
    runtimeOnly.set(r.url, e);
  }

  const template = assets.filter((a) => a.origin === 'template');
  return {
    template: det.templateKey,
    summary: {
      files: assets.length,
      templateAssets: template.length,
      images: assets.filter((a) => a.kind === 'image').length,
      icons: assets.filter((a) => a.kind === 'icon').length,
      videos: assets.filter((a) => a.kind === 'video').length,
      colors: det.colors.length,
      themeTokens: det.colors.filter((c) => c.token).length,
      placedBySection: assets.filter((a) => a.placement.bucket === 'section').length,
      placedByFolderAndReference: assets.filter((a) => a.placement.method === 'folder+reference').length,
      unplaced: assets.filter((a) => a.placement.bucket === 'unplaced').length,
    },
    sections,
    layout,
    shared: by('shared'),
    cms: by('cms'),
    effects: by('effect'),
    fonts: by('font'),
    unplaced: by('unplaced'),
    globalColors: det.colors.filter((c) => c.token || c.sections.length === 0).map((c) => ({ value: c.value, token: c.token, sections: c.sections })),
    externalVideos: det.externalVideos,
    iconLibraries: det.iconLibraries,
    inlineSvg: det.inlineSvg,
    runtime: merge
      ? {
          verticalScores: scores,
          runtimeOnly: [...runtimeOnly.values()].map((e) => ({ url: e.url, kind: e.kind, viewports: [...e.viewports], sections: [...e.sections] })),
          notRendered: merge.notRendered,
          disagreements: merge.disagreements,
        }
      : null,
    manifest: { slots: Object.keys(draft.capabilities.assetSlots).length, themeTokens: draft.capabilities.themeTokens.length, problems: draft.problems },
    warnings: det.warnings,
  };
}

/** Bản đọc nhanh cho người. */
export function toMarkdown(r: GroupedReport): string {
  const L: string[] = [`# Asset inventory — ${r.template}`, ''];
  L.push('| Chỉ số | Giá trị |', '|---|---|', ...Object.entries(r.summary).map(([k, v]) => `| ${k} | ${v} |`), '');
  L.push('## Theo section', '');
  for (const s of r.sections) {
    L.push(`### ${s.page} / ${s.name}${s.top === null ? '' : ` (y=${s.top}px ở pc)`}`, '');
    L.push(`Loại: ${Object.entries(s.counts).map(([k, v]) => `${k} ${v}`).join(', ')}`);
    if (s.colors.length) L.push(`Màu trong code: ${s.colors.map((c) => `\`${c.value}\`${c.token ? ` (${c.token})` : ''}`).join(' ')}`);
    if (s.renderedColors.length) L.push(`Màu render (theo diện tích): ${s.renderedColors.map((c) => `\`${c.value}\` ${c.weight}`).join(' ')}`);
    L.push('', '| slot | file | loại | vai trò | cỡ | cách xác định |', '|---|---|---|---|---|---|');
    for (const a of s.assets) L.push(`| \`${a.slotKey}\` | ${a.file.replace('assets/', '')} | ${a.kind} | ${a.role ?? ''} | ${a.size ?? ''} | ${a.method} ${a.confidence} |`);
    L.push('');
  }
  L.push('## Layout (ngoài section)', '');
  for (const [block, list] of Object.entries(r.layout)) L.push(`- **${block}**: ${list.map((a) => a.file.split('/').at(-1)).join(', ')}`);
  L.push('', '## Dùng chung nhiều section', '');
  for (const a of r.shared) L.push(`- ${a.file} — ${a.usedIn.join(', ')}`);
  L.push('', `## CMS / mock (không phải asset template): ${r.cms.length} file`, `## Hiệu ứng: ${r.effects.length} · Font: ${r.fonts.length} · Chưa đặt được: ${r.unplaced.length}`, '');
  L.push('## Màu toàn cục', '', ...r.globalColors.map((c) => `- \`${c.value}\` ${c.token ? `token **${c.token}**` : ''} ${c.sections.length ? `→ ${c.sections.join(', ')}` : ''}`), '');
  if (r.runtime) {
    L.push('## Runtime', '', '### Gom nhóm chỉ bằng toạ độ dọc (so với data-section thật)', '');
    L.push('| viewport | đúng | chấm | tỉ lệ | ẩn (không toạ độ) | fixed | section bị chia | nhóm lẫn |', '|---|---|---|---|---|---|---|---|');
    for (const s of r.runtime.verticalScores) L.push(`| ${s.viewport} | ${s.correct} | ${s.scored} | ${s.accuracy}% | ${s.hidden} | ${s.fixed} | ${s.splitSections.join('; ')} | ${s.mixedGroups.join('; ')} |`);
    L.push('', `Asset tĩnh không render ở trang/viewport đã chụp: ${r.runtime.notRendered.length}`);
    L.push(`Asset chỉ thấy lúc runtime (CMS/ngoài/inline SVG): ${r.runtime.runtimeOnly.length}`);
    L.push(`Lệch section tĩnh và DOM: ${r.runtime.disagreements.length}`, ...r.runtime.disagreements.map((d) => `- ${d.file}: tĩnh=${d.staticSection}, DOM=${d.domSections.join(',')}`), '');
  }
  L.push(`## Manifest nháp: ${r.manifest.slots} slot, ${r.manifest.themeTokens} token màu, ${r.manifest.problems.length} lỗi hợp đồng`, '');
  if (r.warnings.length) L.push('## Cảnh báo', '', ...r.warnings.map((w) => `- ${w}`));
  return L.join('\n');
}
