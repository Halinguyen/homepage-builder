import { NonRetryableJobError } from '@wp/contracts';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { toJobError } from '../../processors/generate.processor.js';
import { loadEnv } from '../../config/env.js';
import { GeminiImageProvider, nearestAspectRatio } from './gemini-provider.js';
import { NoopImageProvider } from './noop-provider.js';
import { ImagePipelineError, processImage } from './pipeline.js';
import { buildPrompt } from './prompt.js';
import { ProviderContentRejectedError, ProviderRateLimitedError, ProviderRequestError } from './provider.js';

const png = (w: number, h: number, alpha = false) =>
  sharp({ create: { width: w, height: h, channels: alpha ? 4 : 3, background: { r: 200, g: 10, b: 10, alpha: 1 } } })
    .withMetadata({ exif: { IFD0: { Copyright: 'bí mật' } } })
    .png()
    .toBuffer()
    .then((b) => new Uint8Array(b));

const signal = () => new AbortController().signal;
const KEY = 'test-key-khong-that';

/** fetch giả: ghi lại request, trả response theo hàng đợi. */
function fakeFetch(responses: (() => Response)[]) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fn = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    const next = responses.shift();
    if (!next) throw new Error('hết response giả');
    return next();
  }) as typeof fetch;
  return { fn, calls };
}
const json = (status: number, body: unknown) => () => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

describe('pipeline ảnh AI', () => {
  it('cắt + co về đúng kích thước slot, encode WebP, bỏ metadata', async () => {
    const out = await processImage(await png(1024, 1024), { width: 1920, height: 978, outputMime: 'image/webp', transparent: false, maxBytes: 5_000_000 });
    expect(out).toMatchObject({ width: 1920, height: 978, mimeType: 'image/webp' });
    const meta = await sharp(out.bytes).metadata();
    expect([meta.width, meta.height, meta.format]).toEqual([1920, 978, 'webp']);
    expect(meta.exif).toBeUndefined();
  });

  it('PNG cho slot cần trong suốt; cảnh báo khi ảnh không có alpha', async () => {
    const out = await processImage(await png(300, 500), { width: 200, height: 400, outputMime: 'image/png', transparent: true, maxBytes: 5_000_000 });
    expect(out.mimeType).toBe('image/png');
    expect(out.warnings).toHaveLength(1);
    const ok = await processImage(await png(300, 500, true), { width: 200, height: 400, outputMime: 'image/png', transparent: true, maxBytes: 5_000_000 });
    expect(ok.warnings).toHaveLength(0);
  });

  it('JPEG khi slot chỉ nhận JPEG', async () => {
    const out = await processImage(await png(64, 64, true), { width: 32, height: 16, outputMime: 'image/jpeg', transparent: false, maxBytes: 5_000_000 });
    expect((await sharp(out.bytes).metadata()).format).toBe('jpeg');
  });

  it('từ chối SVG, dữ liệu rác, ảnh vượt giới hạn byte', async () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><script>alert(1)</script></svg>');
    await expect(processImage(svg, { width: 10, height: 10, outputMime: 'image/png', transparent: false, maxBytes: 1e6 })).rejects.toBeInstanceOf(ImagePipelineError);
    await expect(processImage(new Uint8Array(64), { width: 10, height: 10, outputMime: 'image/png', transparent: false, maxBytes: 1e6 })).rejects.toBeInstanceOf(ImagePipelineError);
    const noisy = new Uint8Array(await sharp(Buffer.from(Array.from({ length: 512 * 512 * 3 }, () => Math.floor(Math.random() * 256))), { raw: { width: 512, height: 512, channels: 3 } }).png().toBuffer());
    await expect(processImage(noisy, { width: 512, height: 512, outputMime: 'image/png', transparent: false, maxBytes: 2000 })).rejects.toBeInstanceOf(ImagePipelineError);
  });

  it('driver noop sinh đủ số ảnh PNG, pipeline đưa về đúng cỡ', async () => {
    const r = await new NoopImageProvider().generate({ prompt: 'x', width: 1920, height: 978, count: 2, transparentBackground: false, requestId: 'g1' });
    expect(r.images).toHaveLength(2);
    const out = await processImage(r.images[0]!.bytes, { width: 1920, height: 978, outputMime: 'image/webp', transparent: false, maxBytes: 5_000_000 });
    expect([out.width, out.height]).toEqual([1920, 978]);
  });
});

describe('driver Gemini', () => {
  const b64 = async () => Buffer.from(await png(16, 9)).toString('base64');

  it('tỉ lệ gần nhất', () => {
    expect(nearestAspectRatio(1920, 978, ['1:1', '16:9', '21:9', '4:3'])).toBe('16:9');
    expect(nearestAspectRatio(400, 800, ['1:1', '9:16', '3:4'])).toBe('9:16');
  });

  it('generateContent: key ở header (không ở URL), gọi count lần, giải mã inlineData', async () => {
    const data = await b64();
    const ok = json(200, { candidates: [{ finishReason: 'STOP', content: { parts: [{ text: 'đây' }, { inlineData: { mimeType: 'image/png', data } }] } }] });
    const f = fakeFetch([ok, ok]);
    const p = new GeminiImageProvider({ apiKey: KEY, model: 'gemini-2.5-flash-image', baseUrl: 'https://generativelanguage.googleapis.com/v1beta', timeoutMs: 5000, fetch: f.fn });
    const r = await p.generate({ prompt: 'núi', width: 1920, height: 978, count: 2, transparentBackground: false, requestId: 'g' }, signal());
    expect(r.images).toHaveLength(2);
    expect(r.usage).toEqual({ units: 2, unit: 'image' });
    expect(f.calls[0]!.url).toBe('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent');
    expect(f.calls[0]!.url).not.toContain(KEY);
    expect((f.calls[0]!.init.headers as Record<string, string>)['x-goog-api-key']).toBe(KEY);
    expect(JSON.parse(String(f.calls[0]!.init.body)).generationConfig.imageConfig.aspectRatio).toBe('16:9');
  });

  it('imagen: predict với sampleCount', async () => {
    const data = await b64();
    const f = fakeFetch([json(200, { predictions: [{ bytesBase64Encoded: data, mimeType: 'image/png' }, { bytesBase64Encoded: data, mimeType: 'image/png' }] })]);
    const p = new GeminiImageProvider({ apiKey: KEY, model: 'imagen-4.0-generate-001', baseUrl: 'https://generativelanguage.googleapis.com/v1beta', timeoutMs: 5000, fetch: f.fn });
    const r = await p.generate({ prompt: 'x', width: 500, height: 500, count: 2, transparentBackground: false, requestId: 'g' }, signal());
    expect(r.images).toHaveLength(2);
    expect(f.calls[0]!.url).toMatch(/:predict$/);
    expect(JSON.parse(String(f.calls[0]!.init.body)).parameters).toMatchObject({ sampleCount: 2, aspectRatio: '1:1' });
  });

  it('phân loại lỗi: 400 key sai -> không retry, 429 -> retry, 503 -> retry, chặn nội dung -> CONTENT_REJECTED', async () => {
    const mk = (res: () => Response) => new GeminiImageProvider({ apiKey: KEY, model: 'gemini-2.5-flash-image', baseUrl: 'https://generativelanguage.googleapis.com/v1beta', timeoutMs: 5000, fetch: fakeFetch([res]).fn });
    const req = { prompt: 'x', width: 10, height: 10, count: 1, transparentBackground: false, requestId: 'g' };

    const bad = await mk(json(400, { error: { code: 400, status: 'INVALID_ARGUMENT', message: 'API key not valid. Please pass a valid API key.' } })).generate(req, signal()).catch((e: Error) => e);
    expect(bad).toBeInstanceOf(ProviderRequestError);
    expect((bad as Error).message).not.toContain(KEY);
    const badJob = toJobError(bad);
    expect(badJob).toBeInstanceOf(NonRetryableJobError);
    expect((badJob as NonRetryableJobError).code).toBe('PROVIDER_REJECTED');

    const limited = await mk(json(429, { error: { status: 'RESOURCE_EXHAUSTED' } })).generate(req, signal()).catch((e: Error) => e);
    expect(limited).toBeInstanceOf(ProviderRateLimitedError);
    expect(toJobError(limited)).not.toBeInstanceOf(NonRetryableJobError);

    const down = await mk(json(503, { error: { status: 'UNAVAILABLE' } })).generate(req, signal()).catch((e: Error) => e);
    expect(toJobError(down)).not.toBeInstanceOf(NonRetryableJobError);

    const blocked = await mk(json(200, { promptFeedback: { blockReason: 'SAFETY' } })).generate(req, signal()).catch((e: Error) => e);
    expect(blocked).toBeInstanceOf(ProviderContentRejectedError);
    expect((toJobError(blocked) as NonRetryableJobError).code).toBe('CONTENT_REJECTED');

    const noImage = await mk(json(200, { candidates: [{ finishReason: 'STOP', content: { parts: [{ text: 'chỉ có chữ' }] } }] })).generate(req, signal()).catch((e: Error) => e);
    expect((toJobError(noImage) as NonRetryableJobError).code).toBe('PROVIDER_NO_IMAGE');
  });

  it('chỉ cho phép host của Google', () => {
    expect(() => new GeminiImageProvider({ apiKey: KEY, model: 'gemini-2.5-flash-image', baseUrl: 'https://evil.example/v1beta', timeoutMs: 1000 })).toThrow(/host/);
  });
});

describe('cấu hình driver', () => {
  const base = { DATABASE_URL: 'postgresql://x' };
  it('không có key -> noop; có key -> gemini; gemini thiếu key -> lỗi; production không dùng noop', () => {
    expect(loadEnv({ ...base }).AI_IMAGE_PROVIDER).toBe('noop');
    expect(loadEnv({ ...base, AI_IMAGE_KEY: KEY }).AI_IMAGE_PROVIDER).toBe('gemini');
    expect(loadEnv({ ...base, AI_IMAGE_KEY: KEY, AI_IMAGE_PROVIDER: 'noop' }).AI_IMAGE_PROVIDER).toBe('noop');
    expect(() => loadEnv({ ...base, AI_IMAGE_PROVIDER: 'gemini' })).toThrow(/AI_IMAGE_KEY/);
    expect(() => loadEnv({ ...base, NODE_ENV: 'production' })).toThrow(/AI_IMAGE_KEY/);
  });

  it('prompt: người dùng trước, phần hệ thống sau, có tỉ lệ và màu', () => {
    const s = buildPrompt({ userPrompt: 'núi tuyết', preset: 'background', width: 1920, height: 980, transparent: false, colors: ['#ffffff'] });
    expect(s.startsWith('núi tuyết')).toBe(true);
    expect(s).toContain('96:49');
    expect(s).toContain('#ffffff');
  });
});
