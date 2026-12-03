import type { ObjectStorage } from './object-storage.js';

/** Bản trong bộ nhớ cho test. URL ký là giả (`memory://...`), không phục vụ được qua HTTP. */
export class MemoryObjectStorage implements ObjectStorage {
  readonly objects = new Map<string, { body: Uint8Array; contentType: string }>();

  async ensureBucket(): Promise<void> {}

  async presignPut(input: { key: string; expiresInSeconds: number }): Promise<string> {
    return `memory://put/${input.key}?expires=${input.expiresInSeconds}`;
  }

  async presignGet(input: { key: string; expiresInSeconds: number }): Promise<string> {
    return `memory://get/${input.key}?expires=${input.expiresInSeconds}`;
  }

  async put(input: { key: string; body: Uint8Array; contentType: string }): Promise<void> {
    this.objects.set(input.key, { body: input.body, contentType: input.contentType });
  }

  async head(key: string) {
    const o = this.objects.get(key);
    return o ? { sizeBytes: o.body.byteLength, contentType: o.contentType } : null;
  }

  async get(key: string): Promise<Uint8Array | null> {
    return this.objects.get(key)?.body.slice() ?? null;
  }

  async readHead(key: string, length: number): Promise<Uint8Array | null> {
    return this.objects.get(key)?.body.slice(0, length) ?? null;
  }

  async delete(key: string): Promise<void> {
    this.objects.delete(key);
  }

  async ping(): Promise<void> {}
}
