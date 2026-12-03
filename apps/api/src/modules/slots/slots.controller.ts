import { Controller, Get, Headers, Param, ParseUUIDPipe, Query, Res } from '@nestjs/common';
import { Actions, slotsQuerySchema, type ProjectSlotsResponse, type SlotsQuery } from '@wp/contracts';
import type { Response } from 'express';
import { zod } from '../../common/zod.pipe.js';
import { RequirePermission } from '../auth/auth.decorators.js';
import { SlotsService } from './slots.service.js';

@Controller('api/v1/projects/:id')
export class SlotsController {
  constructor(private readonly slots: SlotsService) {}

  /**
   * Slot asset của project cho editor: gom theo trang -> section, kèm ảnh gốc và giá trị manifest hiện tại.
   * Hỗ trợ `If-None-Match` (304). URL ảnh là presigned GET, hết hạn ở `urlsExpireAt`.
   */
  @Get('slots')
  @RequirePermission(Actions.ProjectView)
  async get(
    @Param('id', ParseUUIDPipe) id: string,
    @Query(zod(slotsQuerySchema)) query: SlotsQuery,
    @Headers('if-none-match') ifNoneMatch: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<ProjectSlotsResponse | undefined> {
    const r = await this.slots.get(id, query, ifNoneMatch);
    res.setHeader('ETag', r.etag);
    res.setHeader('Cache-Control', 'private, no-cache');
    if (r.notModified) {
      res.status(304);
      return undefined;
    }
    return r.body;
  }
}
