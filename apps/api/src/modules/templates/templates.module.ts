import { Global, Module } from '@nestjs/common';
import { AdapterRegistry } from './adapter-registry.js';
import { TemplatesController } from './templates.controller.js';
import { TemplatesService } from './templates.service.js';

@Global()
@Module({ controllers: [TemplatesController], providers: [TemplatesService, AdapterRegistry], exports: [TemplatesService, AdapterRegistry] })
export class TemplatesModule {}
