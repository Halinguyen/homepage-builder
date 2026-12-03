import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module.js';
import { ENV, type Env } from './config/env.js';
import { GIT_PROVIDER, GitCliProvider } from './infrastructure/git/git-provider.js';
import { DEPLOY_TARGET, NoopDeployTarget } from './infrastructure/deploy/deploy-target.js';
import { EventPublisher, infraProviders } from './infrastructure/platform.js';
import { NoopPreviewRuntime, PREVIEW_RUNTIME } from './infrastructure/runtime/preview-runtime.js';
import { LocalDirTemplateSource, NoTemplateSource, TEMPLATE_SOURCE, type TemplateSource } from './infrastructure/source/template-source.js';
import { OBJECT_STORAGE, S3ObjectStorage, type ObjectStorage } from '@wp/storage';
import { JobPoller } from './job-poller.js';
import { JobProducer } from './job-producer.js';
import { JobRunner } from './job-runner.js';
import { AnalyzeProcessor } from './processors/analyze.processor.js';
import { CleanupProcessor } from './processors/cleanup.processor.js';
import { CloneProcessor } from './processors/clone.processor.js';
import { DeployProcessor } from './processors/deploy.processor.js';
import { PreviewProcessor } from './processors/preview.processor.js';
import { GenerateProcessor } from './processors/generate.processor.js';
import { GeminiImageProvider } from './infrastructure/imagegen/gemini-provider.js';
import { NoopImageProvider } from './infrastructure/imagegen/noop-provider.js';
import { IMAGE_GEN_PROVIDER, type ImageGenProvider } from './infrastructure/imagegen/provider.js';

@Module({
  imports: [ConfigModule],
  providers: [
    ...infraProviders,
    { provide: GIT_PROVIDER, inject: [ENV], useFactory: (env: Env) => new GitCliProvider(env.GIT_TIMEOUT_SECONDS * 1000) },
    // Hiện chỉ có runtime `noop`; driver thật (docker) thêm ở Phase 7.
    { provide: PREVIEW_RUNTIME, useFactory: () => new NoopPreviewRuntime() },
    { provide: DEPLOY_TARGET, useFactory: () => new NoopDeployTarget() },
    {
      // Sinh ảnh AI: driver theo AI_IMAGE_PROVIDER (loadEnv đã kiểm: gemini phải có key, production không dùng noop).
      provide: IMAGE_GEN_PROVIDER,
      inject: [ENV],
      useFactory: (env: Env): ImageGenProvider =>
        env.AI_IMAGE_PROVIDER === 'gemini'
          ? new GeminiImageProvider({ apiKey: env.AI_IMAGE_KEY!, model: env.AI_IMAGE_MODEL, baseUrl: env.AI_IMAGE_API_URL, timeoutMs: env.AI_IMAGE_TIMEOUT_MS })
          : new NoopImageProvider(),
    },
    {
      provide: TEMPLATE_SOURCE,
      inject: [ENV],
      useFactory: (env: Env): TemplateSource => (env.TEMPLATE_SOURCE_ROOT ? new LocalDirTemplateSource(env.TEMPLATE_SOURCE_ROOT) : new NoTemplateSource()),
    },
    {
      // Tuỳ chọn: thiếu cấu hình thì null, analyze bỏ bước sao ảnh gốc.
      provide: OBJECT_STORAGE,
      inject: [ENV],
      useFactory: (env: Env): ObjectStorage | null =>
        env.OBJECT_STORAGE_ENDPOINT && env.OBJECT_STORAGE_BUCKET && env.OBJECT_STORAGE_ACCESS_KEY && env.OBJECT_STORAGE_SECRET_KEY
          ? new S3ObjectStorage({
              endpoint: env.OBJECT_STORAGE_ENDPOINT,
              region: env.OBJECT_STORAGE_REGION,
              bucket: env.OBJECT_STORAGE_BUCKET,
              accessKeyId: env.OBJECT_STORAGE_ACCESS_KEY,
              secretAccessKey: env.OBJECT_STORAGE_SECRET_KEY,
              rootFolder: env.OBJECT_STORAGE_ROOT_FOLDER,
            })
          : null,
    },
    EventPublisher,
    JobRunner,
    JobProducer,
    CloneProcessor,
    AnalyzeProcessor,
    PreviewProcessor,
    DeployProcessor,
    CleanupProcessor,
    GenerateProcessor,
    JobPoller,
  ],
})
export class WorkerModule {}
