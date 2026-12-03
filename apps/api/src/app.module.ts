import { MiddlewareConsumer, Module, type NestModule } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { HttpExceptionFilter } from './common/http-exception.filter.js';
import { RequestIdMiddleware } from './common/request-id.middleware.js';
import { ConfigModule } from './config/config.module.js';
import { DatabaseModule } from './infrastructure/database/database.module.js';
import { EventsModule } from './infrastructure/events/events.module.js';
import { ObservabilityModule } from './infrastructure/observability/observability.module.js';
import { StorageModule } from './infrastructure/storage/storage.module.js';
import { AssetsModule } from './modules/assets/assets.module.js';
import { AuditModule } from './modules/audit/audit.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { DeploymentsModule } from './modules/deployments/deployments.module.js';
import { EventsApiModule } from './modules/events/events.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { HubModule } from './modules/hub/hub.module.js';
import { JobsModule } from './modules/jobs/jobs.module.js';
import { ManifestsModule } from './modules/manifests/manifests.module.js';
import { PreviewModule } from './modules/preview/preview.module.js';
import { ProjectsModule } from './modules/projects/projects.module.js';
import { RepositoriesModule } from './modules/repositories/repositories.module.js';
import { SlotsModule } from './modules/slots/slots.module.js';
import { TemplatesModule } from './modules/templates/templates.module.js';

@Module({
  imports: [
    // hạ tầng
    ConfigModule,
    ObservabilityModule,
    DatabaseModule,
    StorageModule,
    EventsModule,
    // domain
    AuthModule,
    AuditModule,
    HubModule,
    JobsModule,
    RepositoriesModule,
    TemplatesModule,
    ProjectsModule,
    ManifestsModule,
    AssetsModule,
    SlotsModule,
    PreviewModule,
    DeploymentsModule,
    EventsApiModule,
    HealthModule,
  ],
  providers: [{ provide: APP_FILTER, useClass: HttpExceptionFilter }, RequestIdMiddleware],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes('*path');
  }
}
