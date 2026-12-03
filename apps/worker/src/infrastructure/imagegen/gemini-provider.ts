import {
  ProviderContentRejectedError,
  ProviderNoImageError,
  ProviderRateLimitedError,
  ProviderRequestError,
  type ImageGenProvider,
  type ImageGenRequest,
  type ImageGenResult,
} from './provider.js';

/** Host duy nhất driver được gọi (egress allowlist trong code; network policy ở hạ tầng). */
export const GEMINI_ALLOWED_HOSTS = ['generativelanguage.googleapis.com'] as const;

/** Tỉ lệ khung hỗ trợ (tài liệu Google): Gemini image (`imageConfig.aspectRatio`) và Imagen (`parameters.aspectRatio`). */
const GEMINI_RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'];
const IMAGEN_RATIOS = ['1:1', '3:4', '4:3', '9:16', '16:9'];

/** Giới hạn thân response (base64 của 1–4 ảnh): chặn provider/trung gian trả dữ liệu khổng lồ. */
const MAX_RESPONSE_BYTES = 80 * 1024 * 1024;
const ACCEPTED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);
/** finishReason / blockReason nghĩa là bị chặn vì chính sách nội dung. */
const BLOCKED_REASONS = new Set(['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'SPII', 'IMAGE_SAFETY', 'IMAGE_PROHIBITED_CONTENT', 'RECITATION', 'OTHER']);

/** Tỉ lệ gần nhất (so trên log để 2:1 và 1:2 cách đều 1:1). */
export function nearestAspectRatio(width: number, height: number, options: readonly string[]): string {
  const target = Math.log(width / height);
  let best = options[0]!;
  let bestDiff = Infinity;
  for (const o of options) {
    const [w, h] = o.split(':').map(Number) as [number, number];
    const d = Math.abs(Math.log(w / h) - target);
    if (d < bestDiff) [best, bestDiff] = [o, d];
  }
  return best;
}

export interface GeminiOptions {
  apiKey: string;
  model: string;
  baseUrl: string;
  timeoutMs: number;
  fetch?: typeof fetch;
}

type GoogleError = { error?: { code?: number; status?: string; message?: string } };
type InlineData = { mimeType?: string; data?: string };
type GenerateContentResponse = {
  candidates?: { finishReason?: string; content?: { parts?: { inlineData?: InlineData; inline_data?: InlineData; text?: string }[] } }[];
  promptFeedback?: { blockReason?: string };
};
type PredictResponse = { predictions?: { bytesBase64Encoded?: string; mimeType?: string; raiFilteredReason?: string }[] };

/**
 * Driver Google Generative Language API (REST, `fetch`, không SDK). Key đi trong header `x-goog-api-key`, không bao giờ nằm
 * trong URL, log hay thông điệp lỗi. Hai họ model:
 *  - Gemini image (`gemini-*-image*`): `:generateContent`, mỗi lần một ảnh -> gọi `count` lần.
 *  - Imagen (`imagen-*`): `:predict` với `sampleCount = count`.
 * Lỗi: 429 -> `ProviderRateLimitedError` (retry), 5xx/timeout/mạng -> Error thường (retry), 4xx khác -> `ProviderRequestError`
 * (không retry), bị chặn nội dung -> `ProviderContentRejectedError` (không retry).
 */
export class GeminiImageProvider implements ImageGenProvider {
  readonly key = 'gemini';
  readonly model: string;
  private readonly doFetch: typeof fetch;

  constructor(private readonly opts: GeminiOptions) {
    this.model = opts.model;
    this.doFetch = opts.fetch ?? fetch;
    const host = new URL(opts.baseUrl).hostname;
    if (!(GEMINI_ALLOWED_HOSTS as readonly string[]).includes(host)) throw new Error(`AI_IMAGE_API_URL trỏ tới host không được phép: ${host}`);
  }

  private get isImagen(): boolean {
    return this.model.startsWith('imagen-');
  }

  async generate(req: ImageGenRequest, signal: AbortSignal): Promise<ImageGenResult> {
    const images = this.isImagen ? await this.predict(req, signal) : await this.generateContent(req, signal);
    return { images, model: this.model, usage: { units: images.length, unit: 'image' } };
  }

  private async generateContent(req: ImageGenRequest, signal: AbortSignal): Promise<ImageGenResult['images']> {
    const aspectRatio = nearestAspectRatio(req.width, req.height, GEMINI_RATIOS);
    const out: ImageGenResult['images'] = [];
    for (let i = 0; i < req.count; i++) {
      const body = {
        contents: [{ role: 'user', parts: [{ text: req.prompt }] }],
        generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio } },
      };
      const res = (await this.post(`models/${this.model}:generateContent`, body, signal)) as GenerateContentResponse;
      const blocked = res.promptFeedback?.blockReason;
      if (blocked) throw new ProviderContentRejectedError(`Gemini chặn prompt (${blocked})`);
      const cand = res.candidates?.[0];
      const part = cand?.content?.parts?.map((p) => p.inlineData ?? p.inline_data).find((d) => d?.data);
      if (!part?.data) {
        if (cand?.finishReason && BLOCKED_REASONS.has(cand.finishReason)) throw new ProviderContentRejectedError(`Gemini chặn ảnh (${cand.finishReason})`);
        throw new ProviderNoImageError(`Gemini không trả ảnh (finishReason ${cand?.finishReason ?? 'không có'})`);
      }
      out.push(decode(part.data, part.mimeType));
    }
    return out;
  }

  private async predict(req: ImageGenRequest, signal: AbortSignal): Promise<ImageGenResult['images']> {
    const body = {
      instances: [{ prompt: req.prompt }],
      parameters: { sampleCount: req.count, aspectRatio: nearestAspectRatio(req.width, req.height, IMAGEN_RATIOS), personGeneration: 'allow_adult' },
    };
    const res = (await this.post(`models/${this.model}:predict`, body, signal)) as PredictResponse;
    const preds = res.predictions ?? [];
    const images = preds.filter((p) => p.bytesBase64Encoded).map((p) => decode(p.bytesBase64Encoded!, p.mimeType));
    if (images.length === 0) {
      const reason = preds.find((p) => p.raiFilteredReason)?.raiFilteredReason;
      // Imagen lọc hết ảnh thì trả mảng rỗng (hoặc lý do RAI): coi là bị chặn nội dung.
      throw new ProviderContentRejectedError(reason ? `Imagen lọc ảnh: ${reason.slice(0, 200)}` : 'Imagen không trả ảnh nào (có thể bị lọc nội dung)');
    }
    return images;
  }

  private async post(path: string, body: unknown, signal: AbortSignal): Promise<unknown> {
    const url = `${this.opts.baseUrl.replace(/\/+$/, '')}/${path}`;
    const timeout = AbortSignal.timeout(this.opts.timeoutMs);
    let res: Response;
    try {
      res = await this.doFetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.opts.apiKey },
        body: JSON.stringify(body),
        signal: AbortSignal.any([signal, timeout]),
        redirect: 'error',
      });
    } catch (e) {
      const err = e as Error;
      if (timeout.aborted) throw new Error(`Gemini quá ${this.opts.timeoutMs}ms không trả lời`);
      throw new Error(`Không gọi được Gemini: ${err.name}`);
    }
    const text = await readLimited(res);
    if (res.ok) {
      try {
        return JSON.parse(text);
      } catch {
        throw new Error('Gemini trả body không phải JSON');
      }
    }
    const g = safeJson<GoogleError>(text)?.error;
    const detail = `Gemini HTTP ${res.status}${g?.status ? ` ${g.status}` : ''}${g?.message ? `: ${g.message.slice(0, 300)}` : ''}`;
    if (res.status === 429) {
      const ra = Number(res.headers.get('retry-after'));
      throw new ProviderRateLimitedError(Number.isFinite(ra) && ra > 0 ? ra * 1000 : undefined);
    }
    if (res.status >= 500 || res.status === 408) throw new Error(detail);
    throw new ProviderRequestError(res.status, detail);
  }
}

async function readLimited(res: Response): Promise<string> {
  const len = Number(res.headers.get('content-length'));
  if (Number.isFinite(len) && len > MAX_RESPONSE_BYTES) throw new Error('Response của Gemini quá lớn');
  const buf = new Uint8Array(await res.arrayBuffer());
  if (buf.byteLength > MAX_RESPONSE_BYTES) throw new Error('Response của Gemini quá lớn');
  return new TextDecoder().decode(buf);
}

function safeJson<T>(s: string): T | null {
  try {
    return JSON.parse(s) as T;
  } catch {
    return null;
  }
}

function decode(b64: string, mimeType: string | undefined): { bytes: Uint8Array; mimeType: string } {
  const bytes = new Uint8Array(Buffer.from(b64, 'base64'));
  // MIME do provider khai chỉ để tham khảo: pipeline kiểm lại bằng file signature.
  return { bytes, mimeType: mimeType && ACCEPTED_IMAGE_MIME.has(mimeType) ? mimeType : 'application/octet-stream' };
}
