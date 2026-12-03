import sharp from 'sharp';

/**
 * So nội dung ảnh để gom asset giống nhau (docs/architecture/asset-detection.md mục 8, detector 0.7.0).
 *
 * Hai tầng:
 *  1. **Perceptual hash** (pHash 64-bit, hex 16 ký tự): cổng rẻ. Hai ảnh có Hamming > `PERCEPTUAL_HASH_MAX_DISTANCE` là khác.
 *     pHash quá thô để tách hai nút cùng khung khác chữ (t029: tab "Thiên Hạ Đệ Nhất"/"Đệ Nhất Chiến Thần" lệch 6 bit
 *     trong khi Fanpage PC/MB — cùng ảnh, bản MB cắt lại — lệch 14 bit), nên cần tầng 2.
 *  2. **So khớp sau căn chỉnh**: ảnh thu nhỏ (cạnh dài ≤ `FINGERPRINT_LONG_SIDE`), tìm phép căn tốt nhất (kéo giãn cho vừa,
 *     hoặc giữ tỉ lệ gốc như khi bản MB là bản cắt của PC; kèm dịch vài px), rồi đếm tỉ lệ điểm ảnh lệch > `PIXEL_TOLERANCE`
 *     so với mọi điểm lân cận 3×3 bên kia. Giống khi tỉ lệ ≤ `VISUAL_MISMATCH_MAX` (lấy max của hai chiều A→B, B→A).
 *
 * Kênh so: độ sáng nhân alpha (nền đen) và alpha riêng — icon xám trên nền trong suốt vẫn có hình (nếu chỉ flatten nền xám thì mất).
 */

/**
 * Cổng pHash: Hamming tối đa (trên 64 bit), chỉ để loại nhanh cặp khác hẳn trước khi so ảnh. Đo thật (t029/t030): cặp giống nhau
 * 0–14 bit (Fanpage PC/MB 14), nhưng cặp khác nhau cũng xuống tới 4 bit, nên pHash KHÔNG tự quyết được "giống".
 */
export const PERCEPTUAL_HASH_MAX_DISTANCE = 20;
/** Tỉ lệ điểm ảnh lệch tối đa sau căn chỉnh để coi là cùng nội dung. Đo thật: giống ≤ 0,5%, khác ≥ 2,1%. */
export const VISUAL_MISMATCH_MAX = 0.012;
/** Cạnh dài ảnh thu nhỏ dùng để so (px). 96–128 làm mất nét chữ của nút rộng (tab 564px). */
export const FINGERPRINT_LONG_SIDE = 256;
/** Chênh lệch tối đa của một điểm ảnh (thang 0–255, sau làm mờ 3×3) để coi là khớp. */
export const PIXEL_TOLERANCE = 40;

/** Dấu vân ảnh: pHash + ảnh thu nhỏ 2 kênh (chỉ giữ trong bộ nhớ, không ghi ra JSON). */
export interface VisualPrint {
  /** pHash 64-bit, hex. */
  hash: string;
  /** Kích thước gốc. */
  nw: number;
  nh: number;
  /** Kích thước ảnh thu nhỏ. */
  w: number;
  h: number;
  /** Kênh 0: độ sáng × alpha; kênh 1: alpha. Mỗi kênh w*h byte, đã làm mờ 3×3. */
  data: Uint8Array;
}

/** Tính dấu vân; null khi không decode được (svg không xét, ico, file lỗi). */
export async function visualPrint(buf: Buffer): Promise<VisualPrint | null> {
  try {
    const meta = await sharp(buf).metadata();
    const nw = meta.width;
    const nh = meta.pageHeight ?? meta.height;
    if (!nw || !nh) return null;
    const scale = Math.min(1, FINGERPRINT_LONG_SIDE / Math.max(nw, nh));
    const w = Math.max(4, Math.round(nw * scale));
    const h = Math.max(4, Math.round(nh * scale));
    const thumb = await planes(buf, w, h);
    const small = await planes(buf, 32, 32);
    return { hash: phash(small), nw, nh, w, h, data: blur(thumb, w, h) };
  } catch {
    return null;
  }
}

/** Hai kênh (độ sáng × alpha, alpha) ở kích thước w×h. */
async function planes(buf: Buffer, w: number, h: number): Promise<Uint8Array> {
  const rgba = await sharp(buf).ensureAlpha().resize(w, h, { fit: 'fill', kernel: 'lanczos3' }).raw().toBuffer();
  const n = w * h;
  const out = new Uint8Array(2 * n);
  for (let i = 0; i < n; i++) {
    const a = rgba[i * 4 + 3]!;
    const lum = 0.299 * rgba[i * 4]! + 0.587 * rgba[i * 4 + 1]! + 0.114 * rgba[i * 4 + 2]!;
    out[i] = Math.round((lum * a) / 255);
    out[n + i] = a;
  }
  return out;
}

function blur(p: Uint8Array, w: number, h: number): Uint8Array {
  const o = new Uint8Array(p.length);
  for (let pl = 0; pl < 2; pl++) {
    const base = pl * w * h;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let s = 0;
        let c = 0;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const X = x + dx;
            const Y = y + dy;
            if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
            s += p[base + Y * w + X]!;
            c++;
          }
        o[base + y * w + x] = Math.round(s / c);
      }
  }
  return o;
}

/** pHash: DCT 32×32 của kênh độ sáng × alpha cộng alpha, lấy 8×8 tần số thấp, bit = hệ số > trung vị (bỏ DC khi tính trung vị). */
function phash(p: Uint8Array): string {
  const N = 32;
  const n = N * N;
  const v = new Float64Array(n);
  for (let i = 0; i < n; i++) v[i] = p[i]! + p[n + i]! / 2;
  const cos: number[][] = [];
  for (let u = 0; u < 8; u++) cos.push(Array.from({ length: N }, (_, x) => Math.cos(((2 * x + 1) * u * Math.PI) / (2 * N))));
  const coef: number[] = [];
  for (let u = 0; u < 8; u++)
    for (let k = 0; k < 8; k++) {
      let s = 0;
      for (let y = 0; y < N; y++) {
        const cy = cos[u]![y]!;
        for (let x = 0; x < N; x++) s += v[y * N + x]! * cos[k]![x]! * cy;
      }
      coef.push(s);
    }
  const ac = coef.slice(1).sort((a, b) => a - b);
  const med = ac[31]!;
  let hex = '';
  for (let i = 0; i < 64; i += 4) {
    let nib = 0;
    for (let j = 0; j < 4; j++) nib = (nib << 1) | (coef[i + j]! > med ? 1 : 0);
    hex += nib.toString(16);
  }
  return hex;
}

/** Khoảng cách Hamming giữa hai pHash hex cùng độ dài. */
export function hammingDistance(a: string, b: string): number {
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    let x = parseInt(a[i]!, 16) ^ parseInt(b[i]!, 16);
    while (x) {
      d += x & 1;
      x >>= 1;
    }
  }
  return d;
}

/** Tỉ lệ điểm ảnh lệch sau căn chỉnh tốt nhất (0..1), max của hai chiều. */
export function visualMismatch(a: VisualPrint, b: VisualPrint): number {
  return Math.max(directional(a, b), directional(b, a));
}

/** Cùng nội dung: qua cổng pHash và tỉ lệ lệch ≤ ngưỡng. */
export function looksSame(a: VisualPrint, b: VisualPrint): boolean {
  if (hammingDistance(a.hash, b.hash) > PERCEPTUAL_HASH_MAX_DISTANCE) return false;
  return visualMismatch(a, b) <= VISUAL_MISMATCH_MAX;
}

interface Mapping {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
}

function sample(B: VisualPrint, plane: number, x: number, y: number): number {
  if (x < 0 || y < 0 || x > B.w - 1 || y > B.h - 1) return -1;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(x0 + 1, B.w - 1);
  const y1 = Math.min(y0 + 1, B.h - 1);
  const fx = x - x0;
  const fy = y - y0;
  const o = plane * B.w * B.h;
  const d = B.data;
  return (
    d[o + y0 * B.w + x0]! * (1 - fx) * (1 - fy) + d[o + y0 * B.w + x1]! * fx * (1 - fy) + d[o + y1 * B.w + x0]! * (1 - fx) * fy + d[o + y1 * B.w + x1]! * fx * fy
  );
}

/** Sai số trung bình trên lưới thưa (chọn phép căn); Infinity khi phần chồng quá nhỏ. */
function coarseError(A: VisualPrint, B: VisualPrint, m: Mapping, step: number): number {
  let s = 0;
  let c = 0;
  let total = 0;
  for (let y = 0; y < A.h; y += step)
    for (let x = 0; x < A.w; x += step) {
      total++;
      const bx = x * m.sx + m.tx;
      const by = y * m.sy + m.ty;
      const b0 = sample(B, 0, bx, by);
      if (b0 < 0) continue;
      s += Math.abs(A.data[y * A.w + x]! - b0) + Math.abs(A.data[A.w * A.h + y * A.w + x]! - sample(B, 1, bx, by));
      c++;
    }
  return c < 0.6 * total ? Infinity : s / c;
}

/** Tỉ lệ điểm của A không khớp điểm nào trong lân cận 3×3 tương ứng của B (cả hai kênh). */
function mismatchAt(A: VisualPrint, B: VisualPrint, m: Mapping): number {
  let bad = 0;
  let tot = 0;
  const n = A.w * A.h;
  for (let y = 0; y < A.h; y++)
    for (let x = 0; x < A.w; x++) {
      let worst = 0;
      let inside = true;
      for (let pl = 0; pl < 2 && inside; pl++) {
        const a = A.data[pl * n + y * A.w + x]!;
        let best = Infinity;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const b = sample(B, pl, (x + dx) * m.sx + m.tx, (y + dy) * m.sy + m.ty);
            if (b >= 0) best = Math.min(best, Math.abs(a - b));
          }
        if (best === Infinity) inside = false;
        else worst = Math.max(worst, best);
      }
      if (!inside) continue;
      tot++;
      if (worst > PIXEL_TOLERANCE) bad++;
    }
  return tot < 0.6 * n ? 1 : bad / tot;
}

function directional(A: VisualPrint, B: VisualPrint): number {
  // Giả thuyết tỉ lệ: kéo giãn B cho vừa A, hoặc giữ tỉ lệ gốc (bản MB là bản cắt của PC).
  const k = B.w / B.nw / (A.w / A.nw);
  const scales: [number, number][] = [
    [(B.w - 1) / Math.max(1, A.w - 1), (B.h - 1) / Math.max(1, A.h - 1)],
    [k, k],
  ];
  const shift = Math.max(2, Math.round(0.03 * Math.max(A.w, A.h)));
  const step = Math.max(1, Math.round(Math.max(A.w, A.h) / 96));
  const candidates: { m: Mapping; e: number }[] = [];
  for (const [sx, sy] of scales)
    for (let ty = -shift; ty <= shift; ty++)
      for (let tx = -shift; tx <= shift; tx++) {
        const m = { sx, sy, tx, ty };
        candidates.push({ m, e: coarseError(A, B, m, step) });
      }
  candidates.sort((p, q) => p.e - q.e);
  let best = 1;
  for (const c of candidates.slice(0, 3)) if (Number.isFinite(c.e)) best = Math.min(best, mismatchAt(A, B, c.m));
  return best;
}
