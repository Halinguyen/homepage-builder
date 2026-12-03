import { Module } from '@nestjs/common';
import { AssetsController } from './assets.controller.js';
import { AssetsService } from './assets.service.js';
import { GenerationsController } from './generations.controller.js';
import { GenerationsService } from './generations.service.js';

/** Asset upload + sinh ảnh AI (cùng module asset, ai-image-generation.md mục 3). */
@Module({ controllers: [AssetsController, GenerationsController], providers: [AssetsService, GenerationsService], exports: [AssetsService] })
export class AssetsModule {}
