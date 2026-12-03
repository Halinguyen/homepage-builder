import { Body, Controller, Get, Param, ParseIntPipe, ParseUUIDPipe, Put, Query } from '@nestjs/common';
import { Actions, paginationQuerySchema, putManifestSchema, type ManifestVersionDto, type Page, type PaginationQuery, type PutManifestInput } from '@wp/contracts';
import { zod } from '../../common/zod.pipe.js';
import { CurrentSession, RequirePermission } from '../auth/auth.decorators.js';
import type { Session } from '../auth/auth.types.js';
import { ManifestsService } from './manifests.service.js';

@Controller('api/v1/projects/:id')
export class ManifestsController {
  constructor(private readonly manifests: ManifestsService) {}

  @Get('manifest')
  @RequirePermission(Actions.ProjectView)
  current(@Param('id', ParseUUIDPipe) id: string): Promise<ManifestVersionDto> {
    return this.manifests.current(id);
  }

  /** Tạo version mới. 409 VERSION_CONFLICT nếu `expectedVersion` đã cũ; 422 MANIFEST_INVALID kèm danh sách lỗi. */
  @Put('manifest')
  @RequirePermission(Actions.ProjectUpdate)
  put(@Param('id', ParseUUIDPipe) id: string, @Body(zod(putManifestSchema)) body: PutManifestInput, @CurrentSession() s: Session): Promise<ManifestVersionDto> {
    return this.manifests.put(id, body, s.sub);
  }

  @Get('manifests')
  @RequirePermission(Actions.ProjectView)
  history(@Param('id', ParseUUIDPipe) id: string, @Query(zod(paginationQuerySchema)) q: PaginationQuery): Promise<Page<ManifestVersionDto>> {
    return this.manifests.history(id, q);
  }

  @Get('manifests/:version')
  @RequirePermission(Actions.ProjectView)
  byVersion(@Param('id', ParseUUIDPipe) id: string, @Param('version', ParseIntPipe) version: number): Promise<ManifestVersionDto> {
    return this.manifests.byVersion(id, version);
  }
}
