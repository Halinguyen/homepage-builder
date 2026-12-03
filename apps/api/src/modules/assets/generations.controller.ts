import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import {
  Actions,
  createGenerationRequestSchema,
  generationsQuerySchema,
  type CreateGenerationRequest,
  type CreateGenerationResponse,
  type GenerationDto,
  type GenerationsPage,
  type GenerationsQuery,
} from '@wp/contracts';
import { zod } from '../../common/zod.pipe.js';
import { CurrentSession, RequirePermission } from '../auth/auth.decorators.js';
import type { Session } from '../auth/auth.types.js';
import { GenerationsService } from './generations.service.js';

/** Sinh ảnh AI cho slot (docs/architecture/ai-image-generation.md, docs/api/README.md "Sinh ảnh AI"). */
@Controller('api/v1/projects/:id/assets/generations')
export class GenerationsController {
  constructor(private readonly generations: GenerationsService) {}

  /** 202: đã xếp job `generate`. Quyền riêng `project:generate` (tốn tiền provider). */
  @Post()
  @HttpCode(202)
  @RequirePermission(Actions.ProjectGenerate)
  create(@Param('id', ParseUUIDPipe) id: string, @Body(zod(createGenerationRequestSchema)) body: CreateGenerationRequest, @CurrentSession() s: Session): Promise<CreateGenerationResponse> {
    return this.generations.create(id, body, s.sub);
  }

  /** Lịch sử theo slot (`?assetKey=`), mới nhất trước, phân trang cursor; kèm hạn mức còn lại của người gọi. */
  @Get()
  @RequirePermission(Actions.ProjectView)
  list(@Param('id', ParseUUIDPipe) id: string, @Query(zod(generationsQuerySchema)) query: GenerationsQuery, @CurrentSession() s: Session): Promise<GenerationsPage> {
    return this.generations.list(id, query, s.sub);
  }

  @Get(':generationId')
  @RequirePermission(Actions.ProjectView)
  get(@Param('id', ParseUUIDPipe) id: string, @Param('generationId', ParseUUIDPipe) generationId: string): Promise<GenerationDto> {
    return this.generations.get(id, generationId);
  }
}
