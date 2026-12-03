import { createHash } from 'node:crypto';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { CHARACTER_ROLES, ICON_MAX_PX, MIME_BY_EXT, PAGE_FOLDERS, ROLE_PREFIXES } from '../conventions.js';
import { imageSize } from '../image-size.js';
import { visualPrint, type VisualPrint } from '../visual.js';
import type { AssetKind, AssetOrigin, FolderPlacement, InventoryFile, Variant } from '../types.js';

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const abs = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(abs)));
    else if (entry.isFile()) out.push(abs);
  }
  return out;
}

export function splitName(fileName: string): { stem: string; ext: string; variant: Variant } {
  const dot = fileName.lastIndexOf('.');
  const base = dot > 0 ? fileName.slice(0, dot) : fileName;
  const ext = dot > 0 ? fileName.slice(dot + 1).toLowerCase() : '';
  const m = /^(.*)--(pc|mb)$/.exec(base);
  return m ? { stem: m[1]!, ext, variant: m[2] as Variant } : { stem: base, ext, variant: 'all' };
}

export function roleOf(stem: string): string | null {
  for (const p of ROLE_PREFIXES) if (stem === p || stem.startsWith(`${p}-`)) return p;
  const charRole = stem.replace(/-\d+$/, '');
  if ((CHARACTER_ROLES as readonly string[]).includes(charRole)) return charRole;
  return null;
}

/** Đọc vị trí từ đường dẫn `assets/...` theo STANDARD 7. */
export function folderPlacement(file: string, knownSections: readonly string[]): FolderPlacement {
  const parts = file.split('/');
  if (parts.length === 1) return { scope: 'root' };
  // `public/favicon/` (favicon, apple-touch-icon, android-chrome...) là icon của tài liệu như `public/favicon.png`.
  if (parts[0] === 'favicon') return { scope: 'root' };
  if (parts[0] !== 'assets') return { scope: 'unknown' };
  const [, top, a, b] = parts;
  if (top === 'fonts') return { scope: 'fonts' };
  // STANDARD 7 vẽ `mock/` cạnh `images/`; chấp nhận cả `images/mock/`.
  if (top === 'mock' || (top === 'images' && a === 'mock')) return { scope: 'cms' };
  if (top === 'videos') {
    const { stem } = splitName(parts.at(-1)!);
    const section = [...knownSections].sort((x, y) => y.length - x.length).find((s) => stem === s || stem.startsWith(`${s}-`));
    return section ? { scope: 'videos', page: 'home', section } : { scope: 'videos' };
  }
  if (top !== 'images' || !a) return { scope: 'unknown' };
  if (a === 'common') return { scope: 'common' };
  if (a === 'effects') return { scope: 'effects' };
  if (a === 'layout') return b && parts.length > 4 ? { scope: 'layout', block: b } : { scope: 'layout' };
  const page = PAGE_FOLDERS[a];
  if (page) {
    // images/home/{section}/[{nhóm}/]file  — file nằm thẳng trong images/home/ là cấp trang (vd ảnh nền dài cả trang).
    const inSubfolder = b !== undefined && parts.length > 4;
    if (!inSubfolder) return { scope: 'page', page };
    const group = parts.length > 5 ? parts.slice(4, -1).join('/') : undefined;
    return { scope: 'page', page, section: b, ...(group ? { group } : {}) };
  }
  return { scope: 'unknown' };
}

function kindOf(mime: string, stem: string, role: string | null, file: string, size: { width: number; height: number } | null): AssetKind {
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('font/')) return 'font';
  if (role === 'icon' || stem.startsWith('favicon') || mime === 'image/x-icon') return 'icon';
  if (size && Math.max(size.width, size.height) <= ICON_MAX_PX) return 'icon';
  return 'image';
}

function originOf(folder: FolderPlacement, mime: string): AssetOrigin {
  if (mime.startsWith('font/')) return 'font';
  if (folder.scope === 'cms') return 'cms';
  if (folder.scope === 'effects') return 'effect';
  return 'template';
}

/** Liệt kê mọi file trong `public/`, kèm loại, vai trò, variant và vị trí theo thư mục. */
export async function buildInventory(
  templateDir: string,
  knownSections: readonly string[],
): Promise<{ files: InventoryFile[]; warnings: string[]; prints: Map<string, VisualPrint> }> {
  const publicDir = join(templateDir, 'public');
  const warnings: string[] = [];
  const files: InventoryFile[] = [];
  // Dấu vân nội dung ảnh (gom asset giống nhau, mục 8): giữ ngoài InventoryFile để JSON không phình.
  const prints = new Map<string, VisualPrint>();
  for (const abs of await walk(publicDir)) {
    const rel = relative(publicDir, abs).split(sep).join('/');
    const name = rel.split('/').at(-1)!;
    const { stem, ext, variant } = splitName(name);
    const mime = MIME_BY_EXT[ext];
    if (!mime) {
      warnings.push(`Bỏ qua file không phải asset: public/${rel}`);
      continue;
    }
    const bytes = (await stat(abs)).size;
    const buf = mime.startsWith('image/') ? await readFile(abs) : null;
    const size = buf && mime !== 'image/svg+xml' ? imageSize(buf) : null;
    const print = buf && size ? await visualPrint(buf) : null;
    if (print) prints.set(rel, print);
    const role = roleOf(stem);
    const folder = folderPlacement(rel, knownSections);
    if (folder.scope === 'unknown') warnings.push(`Thư mục không theo STANDARD 7: public/${rel}`);
    files.push({
      file: rel,
      url: `/${rel}`,
      mime,
      bytes,
      ...(size ? { width: size.width, height: size.height } : {}),
      ...(buf ? { contentHash: createHash('sha256').update(buf).digest('hex') } : {}),
      ...(print ? { perceptualHash: print.hash } : {}),
      kind: kindOf(mime, stem, role, rel, size),
      role,
      variant,
      stem,
      origin: originOf(folder, mime),
      folder,
    });
  }
  files.sort((a, b) => a.file.localeCompare(b.file));
  return { files, warnings, prints };
}
