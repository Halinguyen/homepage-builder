import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { Actions, previewRequestSchema, type PreviewCommandResponse, type PreviewRequest, type PreviewSessionDto } from '@wp/contracts';
import { zod } from '../../common/zod.pipe.js';
import { CurrentSession, RequirePermission } from '../auth/auth.decorators.js';
import type { Session } from '../auth/auth.types.js';
import { PreviewService } from './preview.service.js';

@Controller('api/v1/projects/:id')
export class PreviewController {
  constructor(private readonly preview: PreviewService) {}

  @Post('preview')
  @HttpCode(202)
  @RequirePermission(Actions.ProjectPreview)
  start(@Param('id', ParseUUIDPipe) id: string, @Body(zod(previewRequestSchema)) body: PreviewRequest, @CurrentSession() s: Session): Promise<PreviewCommandResponse> {
    return this.preview.start(id, body.manifestVersion, s.sub);
  }

  @Get('preview-sessions/:sessionId')
  @RequirePermission(Actions.ProjectView)
  get(@Param('id', ParseUUIDPipe) id: string, @Param('sessionId', ParseUUIDPipe) sessionId: string): Promise<PreviewSessionDto> {
    return this.preview.get(id, sessionId);
  }

  @Delete('preview-sessions/:sessionId')
  @HttpCode(204)
  @RequirePermission(Actions.ProjectPreview)
  stop(@Param('id', ParseUUIDPipe) id: string, @Param('sessionId', ParseUUIDPipe) sessionId: string, @CurrentSession() s: Session): Promise<void> {
    return this.preview.stop(id, sessionId, s.sub);
  }
}
