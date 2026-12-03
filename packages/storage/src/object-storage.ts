/** Boundary có thể đổi implementation (KIEN_TRUC 4.1): S3, MinIO, hoặc bản trong bộ nhớ khi test. */
export interface ObjectStorage {
  /** Tạo bucket nếu chưa có (idempotent). */
  ensureBucket(): Promise<void>;
  /** URL ký sẵn để client PUT trực tiếp, không đi qua NestJS. */
  presignPut(input: { key: string; contentType: string; contentLength: number; expiresInSeconds: number }): Promise<string>;
  /** URL ký sẵn để trình duyệt đọc object (ảnh gốc, ảnh đã upload). Bucket không public. */
  presignGet(input: { key: string; expiresInSeconds: number }): Promise<string>;
  /** Ghi object từ server (worker tải ảnh gốc của template, ảnh AI). */
  put(input: { key: string; body: Uint8Array; contentType: string }): Promise<void>;
  head(key: string): Promise<{ sizeBytes: number; contentType: string | undefined } | null>;
  /** Đọc toàn bộ object (worker đọc lại bản thô ảnh AI khi retry). Không có thì null. Chỉ dùng cho object nhỏ (ảnh). */
  get(key: string): Promise<Uint8Array | null>;
  /** Đọc `length` byte đầu để kiểm file signature. */
  readHead(key: string, length: number): Promise<Uint8Array | null>;
  delete(key: string): Promise<void>;
  /** Kiểm sống cho readiness. */
  ping(): Promise<void>;
}

export const OBJECT_STORAGE = Symbol('OBJECT_STORAGE');

export interface S3StorageConfig {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  /** Thư mục gốc trong bucket (vd `homepage-builder`): mọi key được thêm tiền tố này; bên ngoài vẫn dùng key không tiền tố. */
  rootFolder?: string;
}
