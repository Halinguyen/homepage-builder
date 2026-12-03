import { detectMime, SIGNATURE_BYTES } from '@wp/storage';
import sharp, { type Metadata } from 'sharp';

/** Ảnh vào lớn hơn chừng này điểm ảnh thì từ chối (chống "bom giải nén"). */
export const MAX_INPUT_PIXELS = 40_000_000;
/** Định dạng nhận từ provider: không bao giờ SVG (có thể chứa script), GIF hay video. */
const INPUT_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);
const OUTPUT_MIME = new Set(['image/webp', 'image/png', 'image/jpeg']);

/** Ảnh hỏng, sai loại, quá lớn: không retry (gọi lại provider không chắc khá hơn, lại tốn tiền). */
export class ImagePipelineError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ImagePipelineError';
  }
}

export interface PipelineOptions {
  width: number;
  height: number;
  /** `image/webp` | `image/png` | `image/jpeg` (chọn bằng `aiOutputMimeFor` lúc tạo generation). */
  outputMime: string;
  /** Slot cần nền trong suốt. Bản simple không tự tách nền: ảnh không có alpha thì chỉ cảnh báo. */
  transparent: boolean;
  maxBytes: number;
}

export interface PipelineResult {
  bytes: Uint8Array;
  mimeType: string;
  width: number;
  height: number;
  warnings: string[];
}

/**
 * Xử lý ảnh từ provider như file người dùng upload (ai-image-generation.md mục 5.4): kiểm signature, giới hạn điểm ảnh, giải mã lại,
 * cắt + co về đúng `width × height` của slot (`cover`, vùng chú ý), encode theo định dạng slot, bỏ toàn bộ metadata (sharp mặc định
 * không chép EXIF/ICC/XMP), giới hạn byte, rồi kiểm lại signature + kích thước của ảnh ra.
 */
export async function processImage(input: Uint8Array, opts: PipelineOptions): Promise<PipelineResult> {
  if (!OUTPUT_MIME.has(opts.outputMime)) throw new ImagePipelineError(`Không encode được ${opts.outputMime}`);
  const detected = detectMime(input.subarray(0, SIGNATURE_BYTES));
  if (!detected || !INPUT_MIME.has(detected)) throw new ImagePipelineError(`Ảnh từ provider không phải PNG/JPEG/WebP (${detected ?? 'không nhận ra'})`);

  let meta: Metadata;
  try {
    meta = await sharp(input, { limitInputPixels: MAX_INPUT_PIXELS, failOn: 'error' }).metadata();
  } catch (e) {
    throw new ImagePipelineError(`Không đọc được ảnh: ${(e as Error).message.slice(0, 200)}`);
  }
  if (!meta.width || !meta.height) throw new ImagePipelineError('Ảnh không có kích thước');
  if (meta.width * meta.height > MAX_INPUT_PIXELS) throw new ImagePipelineError('Ảnh vượt 40 MP');

  const warnings: string[] = [];
  if (opts.transparent && !meta.hasAlpha) warnings.push('Slot cần nền trong suốt nhưng ảnh sinh ra không có kênh alpha (bản simple chưa tự tách nền).');

  const base = () =>
    sharp(input, { limitInputPixels: MAX_INPUT_PIXELS, failOn: 'error' })
      .rotate() // theo EXIF orientation trước khi bỏ metadata
      .resize(opts.width, opts.height, { fit: 'cover', position: sharp.strategy.attention });

  const encode = async (quality: number): Promise<Buffer> => {
    const img = base();
    if (opts.outputMime === 'image/webp') return img.webp({ quality, alphaQuality: 90, effort: 4 }).toBuffer();
    if (opts.outputMime === 'image/jpeg') return img.flatten({ background: '#ffffff' }).jpeg({ quality, mozjpeg: true }).toBuffer();
    // PNG: giảm chất lượng = lượng tử hoá bảng màu.
    return img.png({ compressionLevel: 9, ...(quality < 90 ? { palette: true, quality } : {}) }).toBuffer();
  };

  let out: Buffer | null = null;
  try {
    for (const q of [90, 82, 72, 60, 50]) {
      out = await encode(q);
      if (out.byteLength <= opts.maxBytes) break;
    }
  } catch (e) {
    throw new ImagePipelineError(`Xử lý ảnh lỗi: ${(e as Error).message.slice(0, 200)}`);
  }
  if (!out || out.byteLength > opts.maxBytes) throw new ImagePipelineError(`Ảnh sau khi nén vẫn vượt ${opts.maxBytes} byte`);

  const bytes = new Uint8Array(out);
  if (detectMime(bytes.subarray(0, SIGNATURE_BYTES)) !== opts.outputMime) throw new ImagePipelineError('Ảnh ra không khớp định dạng mong muốn');
  const check = await sharp(bytes).metadata();
  if (check.width !== opts.width || check.height !== opts.height) throw new ImagePipelineError(`Ảnh ra ${check.width}×${check.height}, cần ${opts.width}×${opts.height}`);
  return { bytes, mimeType: opts.outputMime, width: opts.width, height: opts.height, warnings };
}
