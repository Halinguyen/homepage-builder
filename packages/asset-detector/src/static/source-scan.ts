import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { FALLBACK_CONST } from '../conventions.js';
import type { SourceFileInfo, SourceReference } from '../types.js';

const SOURCE_EXT = /\.(tsx?|css)$/;
const ASSET_EXT = 'png|jpe?g|webp|gif|avif|svg|ico|mp4|webm|ttf|otf|woff2?';

export interface RawColor {
  value: string;
  sourceFile: string;
  context: 'theme' | 'class' | 'css';
}

export interface ScannedFile extends SourceFileInfo {
  references: SourceReference[];
  colors: RawColor[];
  /** Tên token màu được dùng qua class/var (`text-crimson`, `var(--color-gold)`). */
  tokenUsages: string[];
  youtubeIds: string[];
  iconImports: { library: string; names: string[] }[];
  inlineSvg: number;
  /** Tên component JSX theo thứ tự xuất hiện (`<HeroSection`, `<SectionShell`...). */
  jsxTags: string[];
  /** Tên import -> file source đã resolve (chỉ import nội bộ). */
  importMap: Record<string, string>;
  /** URL asset được gán cho hằng `FALLBACK_*` (ảnh dự phòng khi API trống/lỗi). */
  fallbackUrls: string[];
}

export interface SourceScan {
  files: ScannedFile[];
  themeTokens: Record<string, string>;
  discoveredSections: string[];
}

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(abs)));
    else if (SOURCE_EXT.test(entry.name) && !/\.(test|spec)\.tsx?$/.test(entry.name)) out.push(abs);
  }
  return out;
}

/** Bỏ chú thích để đường dẫn nhắc trong comment không bị tính là tham chiếu. */
export function stripComments(code: string): string {
  return code.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:"'`\\])\/\/[^\n]*/g, '$1');
}

/** Chuẩn hoá màu về `#rrggbb[aa]` chữ thường; trả null nếu không phải màu. */
export function normalizeColor(raw: string): string | null {
  const s = raw.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3,8})$/.exec(s);
  if (hex) {
    const h = hex[1]!;
    if (h.length === 3 || h.length === 4) return `#${[...h].map((c) => c + c).join('')}`.replace(/^(#[0-9a-f]{6})ff$/, '$1');
    if (h.length === 6) return `#${h}`;
    if (h.length === 8) return `#${h}`.replace(/^(#[0-9a-f]{6})ff$/, '$1');
    return null;
  }
  const rgb = /^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(s);
  if (rgb) {
    const to2 = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
    const base = `#${to2(+rgb[1]!)}${to2(+rgb[2]!)}${to2(+rgb[3]!)}`;
    const a = rgb[4];
    if (a === undefined) return base;
    const alpha = a.endsWith('%') ? parseFloat(a) / 100 : parseFloat(a);
    if (alpha >= 1) return base;
    if (alpha <= 0) return null; // trong suốt: không phải màu hiển thị
    return base + to2(alpha * 255);
  }
  return null;
}

/** Hằng chuỗi trong file: `const NAME = "..."` hoặc template literal. */
function collectConstants(code: string): Map<string, string> {
  const map = new Map<string, string>();
  const re = /\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*(?::\s*[^=;]+)?=\s*(["'`])((?:\\.|(?!\2)[^\\])*)\2/g;
  for (const m of code.matchAll(re)) map.set(m[1]!, m[3]!);
  return map;
}

/** Thay `${NAME}` bằng giá trị hằng (đệ quy); biểu thức không biết -> `*`. */
function resolveTemplate(value: string, consts: Map<string, string>, depth = 0): string {
  if (depth > 5) return value.replace(/\$\{[^}]*\}/g, '*');
  return value.replace(/\$\{\s*([^}]*?)\s*\}/g, (_, expr: string) => {
    const known = /^[A-Za-z_$][\w$]*$/.test(expr) ? consts.get(expr) : undefined;
    return known === undefined ? '*' : resolveTemplate(known, consts, depth + 1);
  });
}

const ASSET_PATH = new RegExp(`/assets/[\\w\\-./*]*?\\.(?:${ASSET_EXT}|\\*)(?=[^\\w]|$)`, 'g');
const ROOT_ASSET = new RegExp(`["'\`(]/((?:favicon|icon|apple-touch-icon)[\\w-]*\\.(?:${ASSET_EXT}))`, 'g');
const BARE_NAME = new RegExp(`["'\`]([\\w\\-]+(?:--(?:pc|mb))?\\.(?:${ASSET_EXT}))["'\`]`, 'g');

/** Mọi đường dẫn asset trong một file, sau khi resolve hằng và template literal. */
export function extractReferences(rawCode: string, sourceFile: string): SourceReference[] {
  const code = stripComments(rawCode);
  const consts = collectConstants(code);
  const found = new Map<string, SourceReference>();
  const add = (url: string) => {
    const clean = url.replace(/\*+/g, '*');
    if (!found.has(clean)) found.set(clean, { sourceFile, url: clean, match: clean.includes('*') ? 'pattern' : 'exact' });
  };

  // 1) Chuỗi thẳng: "/assets/...png", bg-[url(/assets/...)], url("/assets/...")
  for (const m of code.matchAll(ASSET_PATH)) if (!m[0].includes('*')) add(m[0]);
  for (const m of code.matchAll(ROOT_ASSET)) add(`/${m[1]}`);

  // 2) Template literal: resolve `${CONST}`; phần còn lại là biến runtime -> pattern
  for (const m of code.matchAll(/`((?:\\.|[^`\\])*)`/g)) {
    const resolved = resolveTemplate(m[1]!, consts);
    for (const p of resolved.matchAll(ASSET_PATH)) add(p[0]);
    // `${DIR}/${x}` không có đuôi: coi là mọi file trong thư mục
    const dirPattern = /(\/assets\/[\w\-./]+)\/\*$/.exec(resolved.trim());
    if (dirPattern) add(`${dirPattern[1]}/*`);
  }

  // 3) Pattern + tên file trần trong cùng file ("btn-payment.png") -> nâng thành tham chiếu chính xác
  const bare = [...code.matchAll(BARE_NAME)].map((m) => m[1]!);
  for (const ref of [...found.values()].filter((r) => r.match === 'pattern')) {
    const re = patternToRegExp(ref.url);
    const dir = ref.url.slice(0, ref.url.lastIndexOf('/') + 1);
    const upgraded = bare.map((n) => dir + n).filter((u) => !u.includes('*') && re.test(u));
    for (const u of upgraded) add(u);
  }
  return [...found.values()];
}

/** URL asset mà hằng `FALLBACK_*` trỏ tới (sau khi resolve hằng/template literal). */
export function extractFallbackUrls(rawCode: string): string[] {
  const code = stripComments(rawCode);
  const consts = collectConstants(code);
  const out = new Set<string>();
  for (const [name, value] of consts) {
    if (!FALLBACK_CONST.test(name)) continue;
    for (const m of resolveTemplate(value, consts).matchAll(ASSET_PATH)) {
      // Cùng đường dẫn còn được viết thẳng ở chỗ khác trong file: không chỉ là ảnh dự phòng.
      if (!m[0].includes('*') && code.split(m[0]).length <= 2) out.add(m[0]);
    }
  }
  return [...out];
}

export function patternToRegExp(pattern: string): RegExp {
  const esc = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*(?:/[^/]*)*?');
  return new RegExp(`^${esc}$`);
}

function extractSections(code: string, known: readonly string[]): string[] {
  const out = new Set<string>();
  for (const m of code.matchAll(/data-section=\{?\s*["']([a-z][a-z0-9-]*)["']/g)) out.add(m[1]!);
  // Component bọc section nhận tên qua prop (`<SectionShell name="hero">`, `<HeroSection name="news-banner">`)
  for (const m of code.matchAll(/\bname=\{?\s*["']([a-z][a-z0-9-]*)["']/g)) if (known.includes(m[1]!)) out.add(m[1]!);
  return [...out];
}

function extractBlocks(code: string): string[] {
  return [...new Set([...code.matchAll(/data-block=\{?\s*["']([a-z][a-z0-9-]*)["']/g)].map((m) => m[1]!))];
}

function extractImports(code: string): string[] {
  return [...code.matchAll(/(?:from|import)\s*\(?\s*["']((?:@\/|\.\.?\/)[^"']+)["']/g)].map((m) => m[1]!);
}

function extractColors(code: string, sourceFile: string, isCss: boolean): RawColor[] {
  const out: RawColor[] = [];
  const context = isCss ? 'css' : 'class';
  for (const m of code.matchAll(/(?<![\w&\-/])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g)) {
    const v = normalizeColor(m[0]);
    if (v) out.push({ value: v, sourceFile, context });
  }
  for (const m of code.matchAll(/rgba?\([^)]*\)/g)) {
    const v = normalizeColor(m[0].replace(/_/g, ' '));
    if (v) out.push({ value: v, sourceFile, context });
  }
  return out;
}

function extractThemeTokens(css: string): Record<string, string> {
  const tokens: Record<string, string> = {};
  for (const block of css.matchAll(/@theme\b[^{]*\{([\s\S]*?)\n\}/g)) {
    for (const m of block[1]!.matchAll(/--color-([a-z0-9-]+)\s*:\s*([^;]+);/g)) {
      const v = normalizeColor(m[2]!);
      if (v) tokens[m[1]!] = v;
    }
  }
  return tokens;
}

const TOKEN_UTILITIES = 'text|bg|border|border-[trblxy]|from|via|to|fill|stroke|decoration|outline|ring|shadow|caret|accent|placeholder|divide';

/** Quét `src/`: tham chiếu asset, section/block khai báo, import graph, màu, video nhúng, icon. */
export async function scanSource(templateDir: string, knownSections: readonly string[]): Promise<SourceScan> {
  const srcDir = join(templateDir, 'src');
  const absFiles = await walk(srcDir);
  const relOf = (abs: string) => relative(templateDir, abs).split(sep).join('/');
  const relSet = new Set(absFiles.map(relOf));

  const raw = new Map<string, string>();
  for (const abs of absFiles) raw.set(relOf(abs), await readFile(abs, 'utf8'));

  const themeTokens: Record<string, string> = {};
  for (const [file, text] of raw) if (file.endsWith('.css')) Object.assign(themeTokens, extractThemeTokens(text));
  const tokenNames = Object.keys(themeTokens).sort((a, b) => b.length - a.length);
  const tokenRe = tokenNames.length
    ? new RegExp(`(?:\\b(?:${TOKEN_UTILITIES})-(${tokenNames.map((t) => t.replace(/-/g, '\\-')).join('|')})(?![\\w-])|var\\(--color-(${tokenNames.join('|')})\\))`, 'g')
    : null;

  const resolveImport = (from: string, spec: string): string | null => {
    const base = spec.startsWith('@/') ? `src/${spec.slice(2)}` : join(dirname(from), spec).split(sep).join('/');
    for (const cand of [base, `${base}.ts`, `${base}.tsx`, `${base}.css`, `${base}/index.ts`, `${base}/index.tsx`]) if (relSet.has(cand)) return cand;
    return null;
  };

  const files: ScannedFile[] = [];
  const discovered = new Set<string>();
  for (const [file, text] of raw) {
    const isCss = file.endsWith('.css');
    const code = stripComments(text);
    const isMock = file.startsWith('src/mocks/') || file.includes('(mock-api)');
    const declaredSections = isCss ? [] : extractSections(code, knownSections);
    declaredSections.forEach((s) => discovered.add(s));
    const iconImports: ScannedFile['iconImports'] = [];
    for (const m of code.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'](react-icons\/[\w-]+|lucide-react|@heroicons\/react[^"']*|@tabler\/icons-react|@phosphor-icons\/react)["']/g)) {
      iconImports.push({ library: m[2]!, names: m[1]!.split(',').map((s) => s.trim().split(/\s+as\s+/)[0]!).filter(Boolean) });
    }
    const importMap: Record<string, string> = {};
    for (const m of code.matchAll(/import\s+(?:type\s+)?(?:([A-Za-z_$][\w$]*)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s*["']((?:@\/|\.\.?\/)[^"']+)["']/g)) {
      const target = resolveImport(file, m[3]!);
      if (!target) continue;
      if (m[1]) importMap[m[1]] = target;
      for (const part of (m[2] ?? '').split(',')) {
        const local = part.trim().split(/\s+as\s+/).at(-1)?.trim();
        if (local) importMap[local] = target;
      }
    }
    files.push({
      file,
      isMock,
      jsxTags: isCss ? [] : [...code.matchAll(/<([A-Z][\w$]*)\b/g)].map((m) => m[1]!),
      importMap,
      declaredSections,
      sections: [],
      blocks: isCss ? [] : extractBlocks(code),
      imports: extractImports(code).map((s) => resolveImport(file, s)).filter((x): x is string => x !== null),
      references: extractReferences(code, file),
      fallbackUrls: isCss ? [] : extractFallbackUrls(code),
      colors: extractColors(isCss ? code.replace(/@theme\b[^{]*\{[\s\S]*?\n\}/g, '') : code, file, isCss),
      tokenUsages: tokenRe ? [...new Set([...code.matchAll(tokenRe)].map((m) => (m[1] ?? m[2])!))] : [],
      youtubeIds: [...new Set([...text.matchAll(/(?:youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=)|youtu\.be\/)([\w-]{11})/g)].map((m) => m[1]!))],
      iconImports,
      inlineSvg: (code.match(/<svg\b/g) ?? []).length,
    });
  }

  // Section hiệu lực: khai báo trong file, hoặc hợp các section của mọi file import nó (block tách file, content/*.ts).
  const byFile = new Map(files.map((f) => [f.file, f]));
  const importers = new Map<string, string[]>();
  for (const f of files) for (const dep of f.imports) importers.set(dep, [...(importers.get(dep) ?? []), f.file]);
  const memo = new Map<string, string[]>();
  const effective = (file: string, seen: Set<string>): string[] => {
    const hit = memo.get(file);
    if (hit) return hit;
    const f = byFile.get(file);
    if (!f) return [];
    if (f.declaredSections.length) return f.declaredSections;
    if (seen.has(file)) return [];
    seen.add(file);
    const out = [...new Set((importers.get(file) ?? []).flatMap((imp) => effective(imp, seen)))];
    seen.delete(file);
    memo.set(file, out);
    return out;
  };
  for (const f of files) f.sections = effective(f.file, new Set());

  return { files, themeTokens, discoveredSections: [...discovered] };
}
