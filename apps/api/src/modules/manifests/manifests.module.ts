import { Global, Module } from '@nestjs/common';
import { ManifestsController } from './manifests.controller.js';
import { ManifestsService } from './manifests.service.js';

@Global()
@Module({ controllers: [ManifestsController], providers: [ManifestsService], exports: [ManifestsService] })
export class ManifestsModule {}
