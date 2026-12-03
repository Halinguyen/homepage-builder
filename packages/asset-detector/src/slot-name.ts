import { SLOT_NAME_ASSET_MAX_CHARS, slotNameLength } from '@wp/contracts';

/**
 * Tên hiển thị của slot: `{tên section} {số 2 chữ số} - {tên asset}` (docs/architecture/asset-detection.md mục 7).
 * Tên asset dịch từ tên file theo từ điển dưới đây, tối đa `SLOT_NAME_ASSET_MAX_CHARS` ký tự (NFC).
 * Thêm từ: bổ sung vào `PREFIXES` (chỉ áp cho từ đầu tên file), `PHRASES` (cụm nhiều từ), `NOUNS` hoặc `MODIFIERS`.
 */

/** Tiền tố vai trò (STANDARD 7) — chỉ dịch khi đứng đầu tên file. */
export const PREFIXES: Readonly<Record<string, string>> = {
  bg: 'Nền',
  btn: 'Nút',
  icon: 'Icon',
  logo: 'Logo',
  frame: 'Khung',
  title: 'Tiêu đề',
  img: 'Ảnh',
  banner: 'Banner',
  line: 'Đường kẻ',
  tab: 'Tab',
  effect: 'Hiệu ứng',
  text: 'Chữ',
  badge: 'Nhãn',
  // Ngắn để `decor-title-left/right` còn chỗ cho trái/phải trong 20 ký tự ("Hoa văn tiêu đề trái");
  // "Trang trí"/"Hoạ tiết" dài hơn 1–2 ký tự nên bị cắt mất trái/phải.
  decor: 'Hoa văn',
};

/**
 * Cụm nhiều từ, dịch nguyên khối (khớp cụm dài nhất trước). `|` đánh dấu chỗ được phép cắt khi tên quá dài
 * (mỗi đoạn là một đơn vị): `news-list` -> "danh sách|tin" để "Khung danh sách tin" cắt thành "Khung danh sách", không còn "Khung".
 * Áp dụng cả cho `NOUNS`.
 */
export const PHRASES: Readonly<Record<string, string>> = {
  'play-now': 'chơi ngay',
  'play-trailer': 'xem trailer',
  'play-video': 'xem video',
  'news-list': 'danh sách|tin',
  'news-detail': 'chi tiết|tin',
  'news-banner': 'banner|tin',
  'news-more': 'xem thêm|tin',
  'side-menu': 'menu|bên',
  'mobile-header': 'header|mobile',
  'mobile-menu': 'menu|mobile',
  'section-nav': 'điều hướng',
  'top-nav': 'điều hướng|trên',
  'video-modal': 'popup video',
  'category-tabs': 'tab|danh mục',
  'thumb-active': 'ảnh nhỏ|chọn',
  'tab-bar': 'thanh|tab',
  'skill-tooltip': 'tooltip|kỹ năng',
  'btn-menu': 'nút|menu',
};

/** Danh từ. Trong tên ghép tiếng Anh danh từ chính đứng sau (`download-bar`), tiếng Việt đứng trước ("thanh tải game"). */
export const NOUNS: Readonly<Record<string, string>> = {
  qrcode: 'mã QR',
  ranking: 'BXH',
  rank: 'BXH',
  news: 'tin tức',
  download: 'tải game',
  payment: 'nạp thẻ',
  support: 'hỗ trợ',
  giftcode: 'Giftcode',
  fanpage: 'Fanpage',
  group: 'Group',
  appstore: 'App Store',
  googleplay: 'Google Play',
  android: 'Android',
  ios: 'iOS',
  apk: 'APK',
  pc: 'PC',
  slider: 'slide',
  slide: 'slide',
  age: 'độ tuổi',
  game: 'game',
  app: 'app',
  arrow: 'mũi tên',
  chevron: 'mũi tên',
  dot: 'chấm',
  bullet: 'chấm',
  diamond: 'hình thoi',
  menu: 'menu',
  home: 'trang chủ',
  play: 'phát',
  video: 'video',
  trailer: 'trailer',
  community: 'cộng đồng',
  social: 'MXH',
  characters: 'nhân vật',
  character: 'nhân vật',
  features: 'tính năng',
  feature: 'tính năng',
  hero: 'hero',
  announcement: 'thông báo',
  gallery: 'thư viện|ảnh',
  close: 'đóng',
  back: 'quay lại',
  more: 'xem thêm',
  list: 'danh sách',
  detail: 'chi tiết',
  content: 'nội dung',
  post: 'bài viết',
  page: 'trang',
  number: 'số',
  pagination: 'phân trang',
  breadcrumb: 'đường dẫn',
  divider: 'phân cách',
  panel: 'bảng',
  table: 'bảng',
  board: 'bảng',
  bar: 'thanh',
  box: 'hộp',
  tab: 'tab',
  tabs: 'tab',
  nav: 'điều hướng',
  share: 'chia sẻ',
  server: 'server',
  cluster: 'cụm',
  guild: 'bang hội',
  area: 'khu vực',
  description: 'mô tả',
  slogan: 'slogan',
  intro: 'mở đầu',
  event: 'sự kiện',
  playstyle: 'lối chơi',
  skill: 'kỹ năng',
  info: 'thông tin',
  name: 'tên',
  faction: 'phe',
  factions: 'phe',
  thumb: 'ảnh nhỏ',
  art: 'ảnh lớn',
  anim: 'ảnh động',
  artifact: 'bảo vật',
  toggle: 'thu gọn',
  mobile: 'mobile',
  tooltip: 'tooltip',
  header: 'header',
  sidebar: 'thanh bên',
  side: 'bên',
  picker: 'bảng chọn',
  shadow: 'bóng',
  overlay: 'lớp phủ',
  corner: 'góc',
  leaf: 'lá',
  glow: 'ánh sáng',
  vplay: 'Vplay',
  zalo: 'Zalo',
  facebook: 'Facebook',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  favicon: 'Favicon',
  category: 'danh mục',
  modal: 'popup',
  document: 'trang',
  // Từ vai trò khi đứng giữa tên (`bg-btn-event`, `frame-icon-app`).
  bg: 'nền',
  btn: 'nút',
  icon: 'icon',
  logo: 'logo',
  frame: 'khung',
  title: 'tiêu đề',
  img: 'ảnh',
  banner: 'banner',
  text: 'chữ',
  line: 'đường kẻ',
  badge: 'nhãn',
  decor: 'hoa văn',
  effect: 'hiệu ứng',
};

/** Tên phe (thư mục nhóm, t023 `src/content/characters.ts`): `nguy/character-01` -> "Ngụy NV1", `nguy/faction` -> "Phe Ngụy". */
export const FACTIONS: Readonly<Record<string, string>> = {
  ma: 'Ma',
  ngo: 'Ngô',
  nguy: 'Ngụy',
  than: 'Thần',
  thuc: 'Thục',
};

/** Tính từ/bổ ngữ: giữ thứ tự, đứng sau danh từ. */
export const MODIFIERS: Readonly<Record<string, string>> = {
  active: 'chọn',
  inactive: 'thường',
  hover: 'rê chuột',
  default: 'mặc định',
  prev: 'trái',
  left: 'trái',
  next: 'phải',
  right: 'phải',
  large: 'lớn',
  small: 'nhỏ',
  light: 'sáng',
  white: 'trắng',
  new: 'mới',
  primary: 'chính',
  secondary: 'phụ',
  all: 'tất cả',
  quick: 'nhanh',
  top: 'trên',
  bottom: 'dưới',
  now: 'ngay',
};

/** Danh từ đứng đầu cụm ghép thì giữ thứ tự (`btn-event` -> "nút sự kiện", `tab-cluster` -> "tab cụm"). */
const HEAD_FIRST = new Set(['social', 'btn', 'tab', 'tabs', 'slide', 'slider', 'feature', 'skill', 'icon', 'logo', 'frame', 'img', 'text', 'title', 'line', 'bg', 'badge']);

export const MB_SUFFIX = ' (MB)';
export const PC_SUFFIX = ' (PC)';

export interface SlotNameSource {
  key: string;
  /** Đường dẫn trong `public/`. */
  file: string;
  kind: 'image' | 'icon' | 'video';
  variant: 'all' | 'pc' | 'mb';
  bucket: 'section' | 'layout' | 'shared' | 'effect';
  section: string | null;
  block: string | null;
  group: string | null;
}

/** Tên section dùng ở đầu tên hiển thị: section; khung layout -> tên block; dùng chung -> `shared`; hiệu ứng -> `effects`. */
export function slotSectionLabel(s: Pick<SlotNameSource, 'bucket' | 'section' | 'block'>): string {
  if (s.bucket === 'section') return s.section ?? 'page';
  if (s.bucket === 'layout') return s.block ?? 'layout';
  if (s.bucket === 'shared') return 'shared';
  return 'effects';
}

/** Stem tên file: bỏ thư mục, đuôi và hậu tố `--pc`/`--mb`. */
export function fileStem(file: string): string {
  const base = file.split('/').at(-1) ?? file;
  const dot = base.lastIndexOf('.');
  return (dot > 0 ? base.slice(0, dot) : base).replace(/--(pc|mb)$/, '');
}

/** Ghép tên số thứ tự: `announcement 03 - Nút Android`. */
export function slotDisplayName(sectionLabel: string, index: number, assetName: string): string {
  return `${sectionLabel} ${String(index).padStart(2, '0')} - ${assetName}`;
}

const capitalize = (s: string) => (s ? s[0]!.toLocaleUpperCase('vi') + s.slice(1) : s);
const len = slotNameLength;

/** Một "đơn vị" là bản dịch của một từ/cụm; cắt tên chỉ bỏ nguyên đơn vị (không tách "mặc định" thành "mặc"). */
type Unit = string;

function translateGroup(group: string | null): Unit[] {
  if (!group) return [];
  return group.split('/').map((g) => {
    const ch = /^characters?-0*(\d+)$/.exec(g);
    if (ch) return `NV${ch[1]}`;
    return g
      .split('-')
      .map((w) => (/^\d+$/.test(w) ? String(Number(w)) : (FACTIONS[w] ?? NOUNS[w]?.replaceAll('|', ' ') ?? capitalize(w))))
      .join(' ');
  });
}

/** Từ (đã bỏ tiền tố) -> đơn vị tiếng Việt: cụm, danh từ đảo thứ tự, bổ ngữ giữ sau. */
function translateWords(words: string[]): Unit[] {
  const nouns: { text: string; word: string }[] = [];
  const mods: Unit[] = [];
  for (let i = 0; i < words.length; ) {
    let matched = false;
    for (let n = Math.min(3, words.length - i); n >= 2; n--) {
      const phrase = PHRASES[words.slice(i, i + n).join('-')];
      if (phrase) {
        nouns.push({ text: phrase, word: words[i]! });
        i += n;
        matched = true;
        break;
      }
    }
    if (matched) continue;
    const w = words[i++]!;
    if (/^\d+$/.test(w)) mods.push(String(Number(w)));
    else if (MODIFIERS[w]) mods.push(MODIFIERS[w]);
    else nouns.push({ text: NOUNS[w] ?? w, word: w });
  }
  const ordered = nouns.length > 1 && !HEAD_FIRST.has(nouns[0]!.word) ? [...nouns].reverse() : nouns;
  return [...ordered.flatMap((n) => n.text.split('|')), ...mods];
}

/**
 * Các đơn vị của tên asset (chưa cắt). `sectionLabel` dùng để bỏ từ lặp tên section (`bg-announcement` trong announcement);
 * nếu bỏ xong chỉ còn tiền tố thì giữ lại để tên dễ hiểu ("Nền thông báo").
 */
export function assetNameUnits(input: { file: string; kind: SlotNameSource['kind']; group?: string | null; sectionLabel?: string | null }): Unit[] {
  const stem = fileStem(input.file).toLowerCase();
  const rank = /^(?:icon-)?(?:rank|top)-0*(\d+)$/.exec(stem);
  const group = translateGroup(input.group ?? null);
  if (rank) return [...group, `Hạng ${rank[1]}`];

  let words = stem.split(/[-_.\s]+/).filter(Boolean);
  const units: Unit[] = [...group];
  const prefix = words.length > 0 && PREFIXES[words[0]!] ? words.shift()! : null;
  if (prefix) units.push(PREFIXES[prefix]!);
  else if (input.kind === 'video') units.push('Video');

  const sectionWords = new Set((input.sectionLabel ?? '').split('-').filter(Boolean));
  const kept = words.filter((w) => !sectionWords.has(w));
  // Chỉ bỏ từ trùng section khi vẫn còn nội dung để phân biệt.
  if (kept.length > 0 || (!prefix && input.kind !== 'video' && group.length > 0)) words = kept;
  // Phe trong nhóm: `ma/faction` -> "Phe Ma".
  if (words.length === 1 && (words[0] === 'faction' || words[0] === 'factions') && group.length > 0 && !/^NV\d/.test(group.at(-1)!)) return [`Phe ${group.join(' ')}`];
  units.push(...translateWords(words));
  if (units.length === 0) units.push(stem.replace(/-/g, ' '));
  // Sau nhãn nhóm ("NV1") phần tên viết hoa như đầu tên: "NV1 Ảnh nhỏ".
  if (group.length > 0 && units.length > group.length) units[group.length] = capitalize(units[group.length]!);
  return units;
}

/** Ghép đơn vị trong giới hạn: bỏ đơn vị cuối; còn một đơn vị thì bỏ từ cuối; còn một từ thì cắt ký tự. */
export function fitUnits(units: Unit[], max: number): string {
  const u = [...units];
  while (u.length > 1 && len(u.join(' ')) > max) u.pop();
  let s = capitalize(u.join(' '));
  if (len(s) <= max) return s;
  const words = s.split(' ');
  while (words.length > 1 && len(words.join(' ')) > max) words.pop();
  s = words.join(' ');
  return len(s) <= max ? s : Array.from(s.normalize('NFC')).slice(0, max).join('');
}

/** Các phương án ngắn hơn khi tên cắt ở cuối bị trùng: bỏ một đoạn ở giữa (giữ đơn vị đầu và cuối). */
function middleCandidates(units: Unit[], max: number): string[] {
  const out: string[] = [];
  for (let drop = 1; drop <= units.length - 2; drop++) {
    for (let start = 1; start + drop <= units.length - 1; start++) {
      const s = capitalize([...units.slice(0, start), ...units.slice(start + drop)].join(' '));
      if (len(s) <= max) out.push(s);
    }
  }
  return out;
}

/** Tên asset ngắn (không có phần đầu section/số). `variant: 'mb'` thêm " (MB)", tính vào giới hạn. */
export function assetShortName(
  input: { file: string; kind: SlotNameSource['kind']; variant?: SlotNameSource['variant']; group?: string | null; sectionLabel?: string | null },
  max = SLOT_NAME_ASSET_MAX_CHARS,
): string {
  const suffix = input.variant === 'mb' ? MB_SUFFIX : '';
  return fitUnits(assetNameUnits(input), max - len(suffix)) + suffix;
}

export interface SlotPosition {
  top: number;
  left: number;
}

const pairBase = (key: string) => key.replace(/\.(pc|mb)$/, '');
const byKeyNumeric = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true });

/**
 * Gán tên hiển thị cho mọi slot. Số thứ tự đánh riêng trong mỗi tên section, theo vị trí trên trang (`positionOf`, nếu có)
 * rồi theo key; cặp PC/MB (cùng key bỏ `.pc`/`.mb`) dùng chung một số. Kết quả ổn định với cùng đầu vào.
 */
export function assignSlotNames<T extends SlotNameSource>(slots: readonly T[], positionOf: (slot: T) => SlotPosition | null = () => null): Map<string, string> {
  type Pair = { base: string; members: T[]; pos: SlotPosition | null; units: Unit[] };
  const bySection = new Map<string, Map<string, Pair>>();
  for (const s of slots) {
    const label = slotSectionLabel(s);
    const pairs = bySection.get(label) ?? new Map<string, Pair>();
    bySection.set(label, pairs);
    const base = pairBase(s.key);
    const pair = pairs.get(base) ?? { base, members: [], pos: null, units: [] };
    pairs.set(base, pair);
    pair.members.push(s);
    const p = positionOf(s);
    if (p && (!pair.pos || p.top < pair.pos.top || (p.top === pair.pos.top && p.left < pair.pos.left))) pair.pos = p;
  }

  const names = new Map<string, string>();
  for (const [label, pairMap] of bySection) {
    const pairs = [...pairMap.values()].sort((a, b) => {
      if (a.pos && b.pos) return a.pos.top - b.pos.top || a.pos.left - b.pos.left || byKeyNumeric(a.base, b.base);
      if (a.pos || b.pos) return a.pos ? -1 : 1;
      return byKeyNumeric(a.base, b.base);
    });
    for (const p of pairs) {
      // Tên lấy từ bản không phải mb (PC và MB cùng một asset nên cùng phần tên, khác hậu tố).
      const main = [...p.members].sort((a, b) => (a.variant === 'mb' ? 1 : 0) - (b.variant === 'mb' ? 1 : 0))[0]!;
      p.units = assetNameUnits({ file: main.file, kind: main.kind, group: main.group, sectionLabel: label });
    }
    // Cặp có bản mang hậu tố ((MB) hoặc (PC)): MỌI bản dùng chung một phần tên gốc tối đa 20 - 5 = 15 ký tự, để
    // "Khung danh sách" và "Khung danh sách (MB)" trông rõ là cùng asset. Slot không có cặp được dùng đủ 20 ký tự.
    const suffixOf = (p: Pair, m: T) => (m.variant === 'mb' ? MB_SUFFIX : m.variant === 'pc' && p.members.some((x) => x.variant === 'all') ? PC_SUFFIX : '');
    const maxOf = (p: Pair) => (p.members.some((m) => suffixOf(p, m)) ? SLOT_NAME_ASSET_MAX_CHARS - len(MB_SUFFIX) : SLOT_NAME_ASSET_MAX_CHARS);
    const base = fitDistinct(pairs, maxOf);

    pairs.forEach((p, i) => {
      for (const m of p.members) names.set(m.key, slotDisplayName(label, i + 1, base.get(p)! + suffixOf(p, m)));
    });
  }
  return names;
}

/**
 * Cắt tên của các asset trong một section về `max` ký tự. Tên cắt ở cuối mà trùng nhau giữa các asset khác nhau thì thử bỏ
 * một đoạn ở giữa để giữ từ phân biệt ở cuối ("Hoa văn phân trang trái" -> "Hoa văn trái"). Không còn cách thì để trùng
 * (tên hiển thị vẫn khác nhau nhờ số thứ tự). `maxOf`: giới hạn riêng của từng cặp (15 nếu có bản mang hậu tố, 20 nếu không).
 */
function fitDistinct<P extends { units: Unit[] }>(pairs: readonly P[], maxOf: (p: P) => number): Map<P, string> {
  const out = new Map(pairs.map((p) => [p, fitUnits(p.units, maxOf(p))] as const));
  const count = (s: string) => pairs.filter((x) => out.get(x) === s).length;
  const clashing = pairs.filter((p) => count(out.get(p)!) > 1 && len(p.units.join(' ')) > maxOf(p));
  const taken = new Set(pairs.filter((p) => !clashing.includes(p)).map((p) => out.get(p)!));
  for (const p of clashing) {
    const pick = middleCandidates(p.units, maxOf(p)).find((c) => !taken.has(c));
    if (pick) out.set(p, pick);
    taken.add(out.get(p)!);
  }
  return out;
}

/** Phần tên asset của một tên hiển thị (sau `" - "` đầu tiên). */
export const assetPartOf = (displayName: string): string => displayName.slice(displayName.indexOf(' - ') + 3);
