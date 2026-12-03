import { Global, Inject, Logger, Module, type OnModuleInit } from '@nestjs/common';
import { OBJECT_STORAGE, S3ObjectStorage, type ObjectStorage } from '@wp/storage';
import { ENV, type Env } from '../../config/env.js';

const storageConfig = (env: Env) => ({
  endpoint: env.OBJECT_STORAGE_ENDPOINT,
  region: env.OBJECT_STORAGE_REGION,
  bucket: env.OBJECT_STORAGE_BUCKET,
  accessKeyId: env.OBJECT_STORAGE_ACCESS_KEY,
  secretAccessKey: env.OBJECT_STORAGE_SECRET_KEY,
  rootFolder: env.OBJECT_STORAGE_ROOT_FOLDER,
});

@Global()
@Module({
  providers: [{ provide: OBJECT_STORAGE, inject: [ENV], useFactory: (env: Env): ObjectStorage => new S3ObjectStorage(storageConfig(env)) }],
  exports: [OBJECT_STORAGE],
})
export class StorageModule implements OnModuleInit {
  private readonly logger = new Logger(StorageModule.name);

  constructor(@Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage) {}

  async onModuleInit(): Promise<void> {
    // Dev: tự tạo bucket. Production: bucket do hạ tầng cấp; lỗi ở đây chỉ cảnh báo, /readyz sẽ báo 503 nếu thật sự thiếu.
    await this.storage.ensureBucket().catch((e: Error) => this.logger.warn(`Không đảm bảo được bucket: ${e.message}`));
  }
}
