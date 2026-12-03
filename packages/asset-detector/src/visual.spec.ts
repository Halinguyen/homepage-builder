import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { hammingDistance, looksSame, PERCEPTUAL_HASH_MAX_DISTANCE, VISUAL_MISMATCH_MAX, visualMismatch, visualPrint, type VisualPrint } from './visual.js';

/** Nút giả: khung đỏ bo góc trên nền trong suốt + "chữ" là các vạch trắng theo mẫu + một hình tròn (nhân vật). */
const button = (pattern: number[], opts: { w?: number; h?: number; circle?: boolean } = {}) => {
  const w = opts.w ?? 320;
  const h = opts.h ?? 160;
  const bars = pattern.map((x, i) => `<rect x="${24 + i * 14}" y="${40 + (x % 3) * 6}" width="${6 + (x % 4) * 2}" height="${30 + x * 3}" fill="#fff"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160" viewBox="0 0 320 160">
    <rect x="2" y="2" width="316" height="156" rx="14" fill="#c62828" stroke="#ffd54f" stroke-width="4"/>
    ${bars}
    ${opts.circle === false ? '' : '<circle cx="260" cy="90" r="50" fill="#ffcc80"/><circle cx="245" cy="80" r="8" fill="#333"/><circle cx="275" cy="80" r="8" fill="#333"/>'}
  </svg>`;
  return sharp(Buffer.from(svg)).resize(w, h, { fit: 'fill' }).png().toBuffer();
};
const TEXT_A = [3, 1, 4, 1, 5, 2, 6, 3, 5];
const TEXT_B = [2, 7, 1, 8, 2, 8, 1, 8, 4];
const print = async (buf: Promise<Buffer> | Buffer) => (await visualPrint(await buf))!;

describe('perceptual hash + so ảnh (visual.ts)', () => {
  it('pHash 64-bit hex, ổn định; ảnh không decode được -> null', async () => {
    const a = await print(button(TEXT_A));
    const again = await print(button(TEXT_A));
    expect(a.hash).toMatch(/^[0-9a-f]{16}$/);
    expect(a.hash).toBe(again.hash);
    expect(hammingDistance(a.hash, again.hash)).toBe(0);
    expect(hammingDistance('0000000000000000', 'ffffffffffffffff')).toBe(64);
    expect(await visualPrint(Buffer.from('không phải ảnh'))).toBeNull();
  });

  it('cùng nội dung, khác cỡ nhẹ (bản MB thu nhỏ) -> giống', async () => {
    const pc = await print(button(TEXT_A));
    const mb = await print(button(TEXT_A, { w: 310, h: 155 }));
    expect(hammingDistance(pc.hash, mb.hash)).toBeLessThanOrEqual(PERCEPTUAL_HASH_MAX_DISTANCE);
    expect(visualMismatch(pc, mb)).toBeLessThanOrEqual(VISUAL_MISMATCH_MAX);
    expect(looksSame(pc, mb)).toBe(true);
  });

  it('bản MB là bản cắt của PC (không co giãn) -> giống', async () => {
    const full = await button(TEXT_A);
    const cropped = await sharp(full).extract({ left: 0, top: 0, width: 312, height: 155 }).png().toBuffer();
    expect(looksSame(await print(full), await print(cropped))).toBe(true);
  });

  it('cùng khung, cùng cỡ, khác "chữ" -> khác (dù pHash có thể gần)', async () => {
    const a = await print(button(TEXT_A));
    const b = await print(button(TEXT_B));
    expect(visualMismatch(a, b)).toBeGreaterThan(VISUAL_MISMATCH_MAX);
    expect(looksSame(a, b)).toBe(false);
  });

  it('icon xám trên nền trong suốt: mũi tên trái khác mũi tên phải, khác icon tròn', async () => {
    const icon = (body: string, w = 40, h = 32) =>
      sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 40 32">${body}</svg>`)).png().toBuffer();
    const left = await print(icon('<path d="M28 4 L10 16 L28 28" stroke="#848484" stroke-width="6" fill="none"/>'));
    const right = await print(icon('<path d="M12 4 L30 16 L12 28" stroke="#848484" stroke-width="6" fill="none"/>'));
    const leftBig = await print(icon('<path d="M28 4 L10 16 L28 28" stroke="#848484" stroke-width="6" fill="none"/>', 50, 40));
    const medal = await print(icon('<circle cx="20" cy="16" r="14" fill="#848484"/>'));
    expect(looksSame(left, right)).toBe(false);
    expect(looksSame(left, medal)).toBe(false);
    expect(looksSame(left, leftBig)).toBe(true);
  });

  it('đối xứng', async () => {
    const a: VisualPrint = await print(button(TEXT_A));
    const b: VisualPrint = await print(button(TEXT_A, { w: 300, h: 150 }));
    expect(visualMismatch(a, b)).toBe(visualMismatch(b, a));
  });
});
