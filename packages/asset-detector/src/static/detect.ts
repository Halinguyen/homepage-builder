import { basename, resolve } from 'node:path';
import { SIMILAR_SIZE_TOLERANCE_PX } from '@wp/contracts';
import { FALLBACK_STEM, STANDARD_SECTIONS } from '../conventions.js';
import type { DetectedAsset, DetectedColor, InventoryFile, PageSections, Placement, StaticDetection } from '../types.js';
import { looksSame, type VisualPrint } from '../visual.js';
import { buildInventory } from './inventory.js';
import { patternToRegExp, scanSource, type ScannedFile } from './source-scan.js';

const uniq = <T>(xs: T[]) => [...new Set(xs)];

/** Khoá slot hợp lệ với `semanticKey` của manifest: `page.section[.group].stem[.variant]`. */
export function slotKeyOf(f: InventoryFile, p: Placement): string {
  const seg = (s: string) => s.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'x';
  const head =
    p.bucket === 'section' ? [p.page ?? 'home', p.section ?? 'page']
    : p.bucket === 'layout' ? ['layout', p.block ?? 'common']
    : p.bucket === 'shared' ? ['shared']
    : p.bucket === 'cms' ? ['cms']
    : p.bucket === 'effect' ? ['effects']
    : p.bucket === 'font' ? ['fonts']
    : ['unplaced'];
  const parts = [...head, ...(p.group ? p.group.split('/') : []), f.stem, ...(f.variant === 'all' ? [] : [f.variant])].map(seg);
  const key = parts.join('.');
  return /^[a-z]/.test(key) ? key : `a${key}`;
}

function place(f: InventoryFile, usedInSections: string[], usedInBlocks: string[], hasRefs: boolean, mockOnly: boolean): Placement {
  const base = { page: null, section: null, block: null, group: f.folder.group ?? null, conflicts: [] as string[] };
  const folder = f.folder;
  if (f.origin === 'font') return { ...base, bucket: 'font', method: 'folder', confidence: 1 };
  if (f.origin === 'cms') return { ...base, bucket: 'cms', method: 'folder', confidence: 1 };
  // Chỉ dữ liệu mock (src/mocks, route mock) dùng: là dữ liệu API giả, không phải asset của template.
  if (mockOnly) return { ...base, bucket: 'cms', method: 'reference', confidence: 0.9 };
  if (f.origin === 'effect') return { ...base, bucket: 'effect', method: 'folder', confidence: 1 };

  if (folder.section) {
    const p: Placement = { ...base, page: folder.page ?? 'home', section: folder.section, bucket: 'section', method: 'folder', confidence: 0.9 };
    if (usedInSections.includes(folder.section)) return { ...p, method: 'folder+reference', confidence: 1 };
    if (usedInSections.length) p.conflicts.push(`Thư mục nói section "${folder.section}" nhưng code dùng ở: ${usedInSections.join(', ')}`);
    if (!hasRefs) p.conflicts.push('Không tìm thấy tham chiếu trong source (có thể dựng tên động hoặc file thừa)');
    return p;
  }
  if (folder.scope === 'layout') {
    return { ...base, block: folder.block ?? usedInBlocks[0] ?? null, bucket: 'layout', method: hasRefs ? 'folder+reference' : 'folder', confidence: hasRefs ? 1 : 0.8 };
  }
  // Cấp trang (images/home/bg-home.jpg) hoặc common/videos/root: section lấy từ nơi dùng
  const page = folder.page ?? null;
  if (usedInSections.length === 1) {
    return { ...base, page: page ?? 'home', section: usedInSections[0]!, bucket: 'section', method: 'reference', confidence: 0.85 };
  }
  if (usedInSections.length > 1 || folder.scope === 'common') {
    return { ...base, page, bucket: 'shared', method: hasRefs ? 'reference' : 'folder', confidence: hasRefs ? 0.9 : 0.6 };
  }
  if (usedInBlocks.length) return { ...base, block: usedInBlocks[0]!, bucket: 'layout', method: 'reference', confidence: 0.75 };
  if (folder.scope === 'root') return { ...base, bucket: 'layout', block: 'document', method: 'folder', confidence: 0.9 };
  // Ảnh cấp trang (images/news/bg-news.jpg) mà chỉ khung trang/CSS dùng, không có section nào khai báo: khung layout của trang đó.
  if (folder.scope === 'page' && page && hasRefs) return { ...base, page, block: page, bucket: 'layout', method: 'reference', confidence: 0.7 };
  return { ...base, page, bucket: 'unplaced', method: 'none', confidence: 0 };
}

/** Route (thư mục trong `src/app`) -> tên trang theo STANDARD 1. Route lạ dùng chính đường dẫn. */
export function pageKeyOfRoute(route: string): string {
  const r = route.replace(/\([^)]*\)\/?/g, '').replace(/\/$/, '');
  if (r === '') return 'home';
  if (r === 'tin-tuc' || r.startsWith('tin-tuc/danh-muc')) return 'news-list';
  if (r.startsWith('tin-tuc/')) return 'news-detail';
  if (r === 'bang-xep-hang') return 'ranking';
  return r.replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'page';
}

/**
 * Thứ tự section của từng trang: đi theo thẻ JSX từ `page.tsx` xuống component con (tối đa 4 cấp),
 * gặp component khai báo section thì ghi lại. Trang không render section nào thì bỏ.
 */
export function orderSections(files: ScannedFile[]): PageSections[] {
  const byFile = new Map(files.map((f) => [f.file, f]));
  const walk = (file: string, depth: number, seen: Set<string>): string[] => {
    const f = byFile.get(file);
    if (!f || depth > 4 || seen.has(file)) return [];
    seen.add(file);
    const out: string[] = [];
    for (const tag of f.jsxTags) {
      const target = f.importMap[tag];
      if (!target) continue;
      const t = byFile.get(target);
      if (t?.declaredSections.length) out.push(...t.declaredSections);
      else out.push(...walk(target, depth + 1, seen));
    }
    return out;
  };
  return files
    .filter((f) => /^src\/app\/(.*\/)?page\.tsx$/.test(f.file))
    .map((f) => {
      const route = f.file.replace(/^src\/app\/?/, '').replace(/\/?page\.tsx$/, '');
      return { page: pageKeyOfRoute(route), route: `/${route}`, sections: uniq(walk(f.file, 0, new Set())) };
    })
    .filter((p) => p.sections.length > 0)
    .sort((a, b) => a.route.length - b.route.length);
}

/**
 * Gắn `lookalikes`: cặp asset template cùng kind, chênh kích thước ≤ ngưỡng, khác SHA-256 nhưng cùng nội dung ảnh (`visual.ts`).
 * Lọc rẻ trước (kind, kích thước, pHash) rồi mới so ảnh. Role/variant để `findSimilarGroups` xét.
 */
function markLookalikes(assets: DetectedAsset[], prints: ReadonlyMap<string, VisualPrint>, tol = SIMILAR_SIZE_TOLERANCE_PX): void {
  const cands = assets.filter((a) => a.origin === 'template' && (a.kind === 'image' || a.kind === 'icon') && prints.has(a.file));
  for (let i = 0; i < cands.length; i++)
    for (let j = i + 1; j < cands.length; j++) {
      const a = cands[i]!;
      const b = cands[j]!;
      if (a.kind !== b.kind || a.contentHash === b.contentHash) continue;
      if (Math.abs(a.width! - b.width!) > tol || Math.abs(a.height! - b.height!) > tol) continue;
      if (!looksSame(prints.get(a.file)!, prints.get(b.file)!)) continue;
      (a.lookalikes ??= []).push(b.file);
      (b.lookalikes ??= []).push(a.file);
    }
}

/** Tầng tĩnh: inventory `public/` + quét `src/` + gộp tín hiệu. Không chạy code của template. */
export async function detectStatic(templateDir: string): Promise<StaticDetection> {
  const dir = resolve(templateDir);
  // Lượt 1 với danh sách chuẩn để tìm section khai báo thêm trong code, lượt 2 dùng danh sách đầy đủ.
  const firstScan = await scanSource(dir, STANDARD_SECTIONS);
  const knownSections = uniq([...STANDARD_SECTIONS, ...firstScan.discoveredSections]);
  const scan = knownSections.length === STANDARD_SECTIONS.length ? firstScan : await scanSource(dir, knownSections);
  const { files: inventory, warnings, prints } = await buildInventory(dir, knownSections);

  const templateFiles = scan.files.filter((f) => !f.isMock);
  const refIndex: { ref: ScannedFile['references'][number]; src: ScannedFile; re: RegExp | null }[] = scan.files.flatMap((src) =>
    src.references.map((ref) => ({ ref, src, re: ref.match === 'pattern' ? patternToRegExp(ref.url) : null })),
  );

  const assets: DetectedAsset[] = inventory.map((f) => {
    const exact = refIndex.filter((r) => r.re === null && r.ref.url === f.url);
    // Pattern chỉ tính khi file đó không có tham chiếu chính xác nào tới file trong cùng thư mục pattern
    const pattern = refIndex.filter((r) => r.re !== null && r.re.test(f.url) && !exact.some((e) => e.src === r.src));
    const refs = [...exact, ...pattern];
    const nonMockRefs = refs.filter((r) => !r.src.isMock);
    const usedInSections = uniq(nonMockRefs.flatMap((r) => r.src.sections));
    const usedInBlocks = uniq(nonMockRefs.flatMap((r) => r.src.blocks));
    const mockOnly = f.origin === 'template' && refs.length > 0 && nonMockRefs.length === 0;
    if (mockOnly) warnings.push(`Chỉ dữ liệu mock dùng, không tính là slot (nên chuyển vào public/assets/mock/, STANDARD 4.1): public/${f.file}`);
    const placement = place(f, usedInSections, usedInBlocks, nonMockRefs.length > 0, mockOnly);
    // Ảnh dự phòng: tên `*-default`, hoặc mọi tham chiếu (ngoài mock) đều qua hằng `FALLBACK_*`.
    const viaFallbackConst = nonMockRefs.length > 0 && nonMockRefs.every((r) => r.src.fallbackUrls.includes(f.url));
    return {
      ...f,
      slotKey: slotKeyOf(f, placement),
      references: refs.map((r) => r.ref),
      usedInSections,
      usedInBlocks,
      placement,
      runtime: [],
      apiFallback: f.origin === 'template' && (FALLBACK_STEM.test(f.stem) || viaFallbackConst),
    };
  });

  markLookalikes(assets, prints);

  // Tham chiếu không khớp file nào (asset thiếu hoặc đường dẫn dựng sai)
  for (const { ref, src } of refIndex) {
    if (src.isMock) continue;
    const ok = ref.match === 'exact' ? inventory.some((f) => f.url === ref.url) : inventory.some((f) => patternToRegExp(ref.url).test(f.url));
    if (!ok) warnings.push(`Tham chiếu không có file: ${ref.url} (${src.file})`);
  }

  // Màu: token @theme + giá trị viết thẳng, gắn section của file dùng
  const colorMap = new Map<string, DetectedColor>();
  const tokenByValue = new Map(Object.entries(scan.themeTokens).map(([k, v]) => [v, k]));
  const colorOf = (value: string, token: string | null) => {
    let c = colorMap.get(value);
    if (!c) colorMap.set(value, (c = { value, token, usages: [], sections: [] }));
    if (token && !c.token) c.token = token;
    return c;
  };
  for (const [token, value] of Object.entries(scan.themeTokens)) colorOf(value, token).usages.push({ sourceFile: 'src/app/globals.css', context: 'theme', sections: [] });
  for (const f of templateFiles) {
    // Component dùng chung (SectionShell, Carousel...) lan ra mọi section: màu của nó là màu toàn cục, không gán section.
    const sections = f.sections.length > 2 ? [] : f.sections;
    for (const c of f.colors) colorOf(c.value, tokenByValue.get(c.value) ?? null).usages.push({ sourceFile: f.file, context: c.context, sections });
    for (const t of f.tokenUsages) {
      const v = scan.themeTokens[t];
      if (v) colorOf(v, t).usages.push({ sourceFile: f.file, context: 'token-usage', sections });
    }
  }
  const colors = [...colorMap.values()].map((c) => ({ ...c, sections: uniq(c.usages.flatMap((u) => u.sections)) }));

  return {
    templateDir: dir,
    templateKey: basename(dir),
    knownSections,
    pages: orderSections(scan.files.filter((f) => !f.isMock)),
    assets,
    colors,
    externalVideos: scan.files.flatMap((f) => f.youtubeIds.map((id) => ({ provider: 'youtube' as const, id, sourceFile: f.file, origin: f.isMock ? ('cms' as const) : ('template' as const) }))),
    iconLibraries: templateFiles.flatMap((f) => f.iconImports.map((i) => ({ ...i, sourceFile: f.file, sections: f.sections }))),
    inlineSvg: templateFiles.filter((f) => f.inlineSvg > 0).map((f) => ({ sourceFile: f.file, count: f.inlineSvg, sections: f.sections })),
    sourceFiles: scan.files.map(({ file, isMock, declaredSections, sections, blocks, imports }) => ({ file, isMock, declaredSections, sections, blocks, imports })),
    warnings,
  };
}
