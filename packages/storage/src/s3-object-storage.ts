import {
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
  S3ServiceException,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { ObjectStorage, S3StorageConfig } from './object-storage.js';

/** Nối thư mục gốc vào key, bỏ dấu `/` thừa ở hai đầu. Thư mục gốc rỗng thì giữ nguyên key. */
export function withRootFolder(rootFolder: string | undefined, key: string): string {
  const root = (rootFolder ?? '').replace(/^\/+|\/+$/g, '');
  return root ? `${root}/${key.replace(/^\/+/, '')}` : key;
}

const isMissing = (e: unknown) => e instanceof S3ServiceException && (e.$metadata.httpStatusCode === 404 || e.name === 'NotFound' || e.name === 'NoSuchKey');

/** S3-compatible. `forcePathStyle` vì endpoint S3 nội bộ không có DNS theo bucket. */
export class S3ObjectStorage implements ObjectStorage {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly rootFolder: string | undefined;

  constructor(config: S3StorageConfig) {
    this.bucket = config.bucket;
    this.rootFolder = config.rootFolder;
    this.client = new S3Client({
      endpoint: config.endpoint,
      region: config.region,
      forcePathStyle: true,
      credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
    });
  }

  private k(key: string): string {
    return withRootFolder(this.rootFolder, key);
  }

  async ensureBucket(): Promise<void> {
    try {
      await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }));
    } catch (e) {
      if (!isMissing(e)) throw e;
      await this.client.send(new CreateBucketCommand({ Bucket: this.bucket }));
    }
  }

  presignPut(input: { key: string; contentType: string; contentLength: number; expiresInSeconds: number }): Promise<string> {
    const cmd = new PutObjectCommand({ Bucket: this.bucket, Key: this.k(input.key), ContentType: input.contentType, ContentLength: input.contentLength });
    return getSignedUrl(this.client, cmd, { expiresIn: input.expiresInSeconds });
  }

  presignGet(input: { key: string; expiresInSeconds: number }): Promise<string> {
    return getSignedUrl(this.client, new GetObjectCommand({ Bucket: this.bucket, Key: this.k(input.key) }), { expiresIn: input.expiresInSeconds });
  }

  async put(input: { key: string; body: Uint8Array; contentType: string }): Promise<void> {
    await this.client.send(new PutObjectCommand({ Bucket: this.bucket, Key: this.k(input.key), Body: input.body, ContentType: input.contentType }));
  }

  async head(key: string) {
    try {
      const r = await this.client.send(new HeadObjectCommand({ Bucket: this.bucket, Key: this.k(key) }));
      return { sizeBytes: Number(r.ContentLength ?? 0), contentType: r.ContentType };
    } catch (e) {
      if (isMissing(e)) return null;
      throw e;
    }
  }

  async get(key: string): Promise<Uint8Array | null> {
    try {
      const r = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: this.k(key) }));
      return r.Body ? await r.Body.transformToByteArray() : null;
    } catch (e) {
      if (isMissing(e)) return null;
      throw e;
    }
  }

  async readHead(key: string, length: number): Promise<Uint8Array | null> {
    try {
      const r = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: this.k(key), Range: `bytes=0-${length - 1}` }));
      return r.Body ? await r.Body.transformToByteArray() : null;
    } catch (e) {
      if (isMissing(e)) return null;
      throw e;
    }
  }

  async delete(key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: this.k(key) }));
  }

  async ping(): Promise<void> {
    await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }));
  }
}
