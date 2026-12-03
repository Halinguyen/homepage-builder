import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import {
  Actions,
  createProjectSchema,
  updateProjectSchema,
  paginationQuerySchema,
  type AsyncCommandResponse,
  type CreateProjectInput,
  type Page,
  type PaginationQuery,
  type ProjectDto,
  type UpdateProjectInput,
} from '@wp/contracts';
import { zod } from '../../common/zod.pipe.js';
import { AuditService } from '../audit/audit.service.js';
import { CurrentSession, RequirePermission } from '../auth/auth.decorators.js';
import type { Session } from '../auth/auth.types.js';
import { ProjectsService } from './projects.service.js';

@Controller('api/v1/projects')
export class ProjectsController {
  constructor(
    private readonly projects: ProjectsService,
    private readonly audit: AuditService,
  ) {}

  @Post()
  @RequirePermission(Actions.ProjectCreate)
  create(@Body(zod(createProjectSchema)) body: CreateProjectInput, @CurrentSession() s: Session): Promise<ProjectDto> {
    return this.projects.create(body, { sub: s.sub, email: s.email });
  }

  @Get()
  @RequirePermission(Actions.ProjectView)
  list(@Query(zod(paginationQuerySchema)) q: PaginationQuery): Promise<Page<ProjectDto>> {
    return this.projects.list(q);
  }

  @Get(':id')
  @RequirePermission(Actions.ProjectView)
  get(@Param('id', ParseUUIDPipe) id: string): Promise<ProjectDto> {
    return this.projects.get(id);
  }

  /** Đổi tên / gắn-bỏ game (`gameId`). gameId không thuộc danh sách Hub cho phép -> 403; Hub chưa sẵn sàng -> 503 (không lưu). */
  @Patch(':id')
  @RequirePermission(Actions.ProjectUpdate)
  update(@Param('id', ParseUUIDPipe) id: string, @Body(zod(updateProjectSchema)) body: UpdateProjectInput, @CurrentSession() s: Session): Promise<ProjectDto> {
    return this.projects.update(id, body, { sub: s.sub, email: s.email });
  }

  /** 202: clone chạy nền; theo dõi bằng GET /api/v1/jobs/:jobId. */
  @Post(':id/clone')
  @HttpCode(202)
  @RequirePermission(Actions.ProjectUpdate)
  clone(@Param('id', ParseUUIDPipe) id: string, @CurrentSession() s: Session): Promise<AsyncCommandResponse> {
    return this.projects.clone(id, s.sub);
  }

  @Get(':id/analysis')
  @RequirePermission(Actions.ProjectView)
  analysis(@Param('id', ParseUUIDPipe) id: string) {
    return this.projects.analysis(id);
  }

  @Get(':id/audit')
  @RequirePermission(Actions.ProjectView)
  async auditLog(@Param('id', ParseUUIDPipe) id: string, @Query(zod(paginationQuerySchema)) q: PaginationQuery) {
    await this.projects.mustFind(id);
    const rows = await this.audit.listForProject(id, q.limit);
    return {
      items: rows.map((r) => ({ id: r.id, actorId: r.actorId, action: r.action, resourceType: r.resourceType, resourceId: r.resourceId, changes: r.changes, createdAt: r.createdAt.toISOString() })),
    };
  }
}
