import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { Actions, uploadSessionRequestSchema, type UploadSessionDto, type UploadSessionRequest } from '@wp/contracts';
import { zod } from '../../common/zod.pipe.js';
import { CurrentSession, RequirePermission } from '../auth/auth.decorators.js';
import type { Session } from '../auth/auth.types.js';
import { AssetsService, type AssetDto } from './assets.service.js';

@Controller('api/v1/projects/:id/assets')
export class AssetsController {
  constructor(private readonly assets: AssetsService) {}

  @Get()
  @RequirePermission(Actions.ProjectView)
  list(@Param('id', ParseUUIDPipe) id: string): Promise<{ items: AssetDto[] }> {
    return this.assets.list(id);
  }

  @Post('upload-session')
  @RequirePermission(Actions.ProjectUpdate)
  uploadSession(@Param('id', ParseUUIDPipe) id: string, @Body(zod(uploadSessionRequestSchema)) body: UploadSessionRequest, @CurrentSession() s: Session): Promise<UploadSessionDto> {
    return this.assets.createUploadSession(id, body, s.sub);
  }

  /** Gọi sau khi client PUT file lên `uploadUrl`. Server kiểm kích thước và file signature rồi đánh dấu READY. */
  @Post(':assetId/complete')
  @HttpCode(200)
  @RequirePermission(Actions.ProjectUpdate)
  complete(@Param('id', ParseUUIDPipe) id: string, @Param('assetId', ParseUUIDPipe) assetId: string, @CurrentSession() s: Session): Promise<AssetDto> {
    return this.assets.complete(id, assetId, s.sub);
  }
}
