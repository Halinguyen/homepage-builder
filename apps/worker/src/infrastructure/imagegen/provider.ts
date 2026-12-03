/**
 * Boundary provider sinh ảnh (docs/architecture/ai-image-generation.md mục 4.3), cùng kiểu với `DeployTarget`/`PreviewRuntime`:
 * driver `noop` cho dev/test, driver thật chọn qua env (`AI_IMAGE_PROVIDER`). Secret của provider chỉ nằm trong driver ở worker.
 */
export interface ImageGenRequest {
  /** Prompt cuối cùng đã dựng (prompt người dùng + phần hệ thống). */
  prompt: string;
  /** Kích thước nhắm tới; driver làm tròn về tỉ lệ/kích thước hỗ trợ gần nhất, pipeline cắt lại đúng cỡ slot. */
  width: number;
  height: number;
  count: number;
  transparentBackground: boolean;
  /** Khoá idempotency (generationId), gửi kèm nếu provider hỗ trợ. */
  requestId: string;
}

export interface ImageGenResult {
  /** Bytes thô từ provider: dữ liệu KHÔNG tin cậy, pipeline kiểm signature + giải mã lại. */
  images: { bytes: Uint8Array; mimeType: string }[];
  model: string;
  /** Đơn vị chi phí (nếu có), để thống kê. */
  usage?: { units: number; unit: string };
}

export interface ImageGenProvider {
  readonly key: string;
  readonly model: string;
  generate(req: ImageGenRequest, signal: AbortSignal): Promise<ImageGenResult>;
}

/** Provider từ chối vì chính sách nội dung: không retry (job FAILED `CONTENT_REJECTED`). */
export class ProviderContentRejectedError extends Error {
  constructor(message = 'Provider từ chối nội dung yêu cầu') {
    super(message);
    this.name = 'ProviderContentRejectedError';
  }
}

/** 429 của provider: retry theo backoff của JobRunner. */
export class ProviderRateLimitedError extends Error {
  constructor(public readonly retryAfterMs?: number) {
    super('Provider báo vượt giới hạn tần suất (429)');
    this.name = 'ProviderRateLimitedError';
  }
}

/** Lỗi 4xx không sửa được bằng retry (key sai, model không tồn tại, tham số sai): job FAILED `PROVIDER_REJECTED`. */
export class ProviderRequestError extends Error {
  constructor(
    public readonly httpStatus: number,
    message: string,
  ) {
    super(message);
    this.name = 'ProviderRequestError';
  }
}

/** Provider trả về nhưng không có ảnh (model chỉ trả chữ...): không retry, tránh tốn tiền lặp. */
export class ProviderNoImageError extends Error {
  constructor(message = 'Provider không trả về ảnh') {
    super(message);
    this.name = 'ProviderNoImageError';
  }
}

export const IMAGE_GEN_PROVIDER = Symbol('IMAGE_GEN_PROVIDER');
