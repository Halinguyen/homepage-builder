import sharp from 'sharp';
import type { ImageGenProvider, ImageGenRequest, ImageGenResult } from './provider.js';

/** Màu ổn định theo chuỗi (cùng generation + chỉ số -> cùng màu). */
function colorOf(seed: string): { r: number; g: number; b: number } {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const u = h >>> 0;
  return { r: 64 + (u & 0x7f), g: 64 + ((u >>> 8) & 0x7f), b: 64 + ((u >>> 16) & 0x7f) };
}

/**
 * Driver `noop`: ảnh màu đặc có ghi kích thước, tạo bằng sharp. Không gọi mạng, không tốn tiền: dev, e2e và CI chạy đủ vòng đời
 * (giống `PREVIEW_RUNTIME_DRIVER=noop`). Cố ý trả ảnh khác tỉ lệ slot (vuông) để pipeline phải cắt về đúng cỡ.
 */
export class NoopImageProvider implements ImageGenProvider {
  readonly key = 'noop';
  readonly model = 'noop-solid';

  async generate(req: ImageGenRequest): Promise<ImageGenResult> {
    const side = Math.min(1024, Math.max(64, Math.max(req.width, req.height)));
    const images = await Promise.all(
      Array.from({ length: req.count }, async (_, i) => {
        const label = `${req.width}×${req.height} #${i + 1}`;
        const svg = Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}"><text x="50%" y="50%" font-size="${Math.round(side / 12)}" fill="#fff" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif">${label}</text></svg>`,
        );
        const bytes = await sharp({
          create: { width: side, height: side, channels: req.transparentBackground ? 4 : 3, background: { ...colorOf(`${req.requestId}:${i}`), alpha: 1 } },
        })
          .composite([{ input: svg }])
          .png()
          .toBuffer();
        return { bytes: new Uint8Array(bytes), mimeType: 'image/png' };
      }),
    );
    return { images, model: this.model, usage: { units: 0, unit: 'image' } };
  }
}
