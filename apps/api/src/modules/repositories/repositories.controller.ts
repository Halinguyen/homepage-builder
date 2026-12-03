import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { Actions, createRepositorySchema, paginationQuerySchema, type CreateRepositoryInput, type Page, type PaginationQuery, type RepositoryDto } from '@wp/contracts';
import { zod } from '../../common/zod.pipe.js';
import { CurrentSession, RequirePermission } from '../auth/auth.decorators.js';
import type { Session } from '../auth/auth.types.js';
import { RepositoriesService } from './repositories.service.js';

@Controller('api/v1/repositories')
export class RepositoriesController {
  constructor(private readonly repos: RepositoriesService) {}

  @Post()
  @RequirePermission(Actions.RepositoryManage)
  create(@Body(zod(createRepositorySchema)) body: CreateRepositoryInput, @CurrentSession() s: Session): Promise<RepositoryDto> {
    return this.repos.create(body, s.sub);
  }

  @Get()
  @RequirePermission(Actions.RepositoryView)
  list(@Query(zod(paginationQuerySchema)) q: PaginationQuery): Promise<Page<RepositoryDto>> {
    return this.repos.list(q);
  }
}
