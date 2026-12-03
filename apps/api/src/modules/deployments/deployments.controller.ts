import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import {
  Actions,
  createDeploymentSchema,
  paginationQuerySchema,
  rollbackSchema,
  type CreateDeploymentInput,
  type DeploymentCommandResponse,
  type DeploymentDto,
  type Page,
  type PaginationQuery,
  type RollbackInput,
} from '@wp/contracts';
import { zod } from '../../common/zod.pipe.js';
import { CurrentSession, RequirePermission } from '../auth/auth.decorators.js';
import type { Session } from '../auth/auth.types.js';
import { DeploymentsService } from './deployments.service.js';

@Controller('api/v1/projects/:id')
export class DeploymentsController {
  constructor(private readonly deployments: DeploymentsService) {}

  @Post('deployments')
  @HttpCode(202)
  @RequirePermission(Actions.ProjectDeploy)
  create(@Param('id', ParseUUIDPipe) id: string, @Body(zod(createDeploymentSchema)) body: CreateDeploymentInput, @CurrentSession() s: Session): Promise<DeploymentCommandResponse> {
    return this.deployments.create(id, body.manifestVersion, s.sub);
  }

  @Get('deployments')
  @RequirePermission(Actions.ProjectView)
  list(@Param('id', ParseUUIDPipe) id: string, @Query(zod(paginationQuerySchema)) q: PaginationQuery): Promise<Page<DeploymentDto>> {
    return this.deployments.list(id, q);
  }

  @Post('rollback')
  @HttpCode(202)
  @RequirePermission(Actions.ProjectDeploy)
  rollback(@Param('id', ParseUUIDPipe) id: string, @Body(zod(rollbackSchema)) body: RollbackInput, @CurrentSession() s: Session): Promise<DeploymentCommandResponse> {
    return this.deployments.rollback(id, body.deploymentId, s.sub);
  }
}
