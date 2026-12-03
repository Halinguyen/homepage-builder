import { Controller, Get, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { Actions, type JobDto } from '@wp/contracts';
import { RequirePermission } from '../auth/auth.decorators.js';
import { JobsService } from './jobs.service.js';

@Controller('api/v1/jobs')
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  /** Nguồn trạng thái chuẩn; FE reconnect hoặc poll tại đây. */
  @Get(':id')
  @RequirePermission(Actions.ProjectView)
  get(@Param('id', ParseUUIDPipe) id: string): Promise<JobDto> {
    return this.jobs.get(id);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @RequirePermission(Actions.ProjectUpdate)
  cancel(@Param('id', ParseUUIDPipe) id: string): Promise<JobDto> {
    return this.jobs.cancel(id);
  }
}
