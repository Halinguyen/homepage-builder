import { ArgumentsHost, Catch, HttpException, type ExceptionFilter } from '@nestjs/common';
import { ErrorCodes, type ApiErrorBody } from '@wp/contracts';
import type { Response } from 'express';
import { ZodError } from 'zod';
import { AppLogger } from '../infrastructure/observability/logger.js';
import { AppError } from './errors.js';
import { requestContext } from './request-context.js';

const BY_STATUS: Record<number, string> = {
  400: ErrorCodes.Validation,
  401: ErrorCodes.Unauthenticated,
  403: ErrorCodes.Forbidden,
  404: ErrorCodes.NotFound,
  409: ErrorCodes.Conflict,
  503: ErrorCodes.Unavailable,
};

/**
 * Mọi lỗi ra ngoài có dạng `{ error: { code, message, requestId, details? } }`.
 * Lỗi không lường trước trả 500 với thông điệp chung; chi tiết chỉ nằm trong log (không lộ stack).
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: AppLogger) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();
    const requestId = requestContext.get()?.requestId;
    const { status, body } = this.toBody(exception, requestId);
    if (status >= 500 && status !== 503) this.logger.error(exception instanceof Error ? exception.stack ?? exception.message : String(exception));
    if (res.headersSent) return;
    res.status(status).json(body);
  }

  private toBody(exception: unknown, requestId?: string): { status: number; body: ApiErrorBody } {
    if (exception instanceof ZodError) {
      return {
        status: 400,
        body: { error: { code: ErrorCodes.Validation, message: 'Dữ liệu không hợp lệ', requestId, details: { issues: exception.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) } } },
      };
    }
    if (exception instanceof AppError) {
      return { status: exception.getStatus(), body: { error: { code: exception.code, message: exception.message, requestId, details: exception.details } } };
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const r = exception.getResponse();
      const raw = typeof r === 'string' ? r : (r as { message?: string | string[] }).message;
      const message = Array.isArray(raw) ? raw.join('; ') : (raw ?? exception.message);
      return { status, body: { error: { code: BY_STATUS[status] ?? `HTTP_${status}`, message, requestId } } };
    }
    return { status: 500, body: { error: { code: ErrorCodes.Internal, message: 'Lỗi hệ thống. Vui lòng thử lại.', requestId } } };
  }
}
