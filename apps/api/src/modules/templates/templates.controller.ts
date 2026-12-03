import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import {
  Actions,
  createTemplateSchema,
  paginationQuerySchema,
  type CreateTemplateInput,
  type Page,
  type PaginationQuery,
  type TemplateCapabilitiesDto,
  type TemplateDto,
} from '@wp/contracts';
import { zod } from '../../common/zod.pipe.js';
import { CurrentSession, RequirePermission } from '../auth/auth.decorators.js';
import type { Session } from '../auth/auth.types.js';
import { TemplatesService } from './templates.service.js';

@Controller('api/v1/templates')
export class TemplatesController {
  constructor(private readonly templates: TemplatesService) {}

  @Post()
  @RequirePermission(Actions.RepositoryManage)
  create(@Body(zod(createTemplateSchema)) body: CreateTemplateInput, @CurrentSession() s: Session): Promise<TemplateDto> {
    return this.templates.create(body, s.sub);
  }

  @Get(':id/capabilities')
  @RequirePermission(Actions.RepositoryView)
  capabilities(@Param('id', ParseUUIDPipe) id: string): Promise<TemplateCapabilitiesDto> {
    return this.templates.capabilities(id);
  }

  @Get()
  @RequirePermission(Actions.RepositoryView)
  list(@Query(zod(paginationQuerySchema)) q: PaginationQuery): Promise<Page<TemplateDto>> {
    return this.templates.list(q);
  }
}
