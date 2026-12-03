import { Injectable, type NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { pickId, requestContext } from './request-context.js';
import { AppLogger } from '../infrastructure/observability/logger.js';

/** Gắn requestId/correlationId vào mọi request và log một dòng khi xong. Không log header nhạy cảm. */
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  constructor(private readonly logger: AppLogger) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const requestId = pickId(req.header('x-request-id'));
    const correlationId = pickId(req.header('x-correlation-id') ?? requestId);
    res.setHeader('X-Request-Id', requestId);
    const started = process.hrtime.bigint();

    res.on('finish', () => {
      const ms = Number(process.hrtime.bigint() - started) / 1e6;
      const path = req.originalUrl.split('?')[0]; // bỏ query: có thể chứa code/state của OIDC
      this.logger.info({ requestId, method: req.method, path, status: res.statusCode, ms: Math.round(ms) }, 'request');
    });

    requestContext.run({ requestId, correlationId }, next);
  }
}
