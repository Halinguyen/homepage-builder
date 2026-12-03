import { HttpException } from '@nestjs/common';
import { ErrorCodes } from '@wp/contracts';

/** Lỗi nghiệp vụ có mã ổn định cho frontend. */
export class AppError extends HttpException {
  constructor(
    public readonly code: string,
    status: number,
    message: string,
    public readonly details?: unknown,
  ) {
    super({ code, message, details }, status);
  }
}

export const notFound = (what: string) => new AppError(ErrorCodes.NotFound, 404, `${what} không tồn tại`);
export const conflict = (message: string, details?: unknown) => new AppError(ErrorCodes.Conflict, 409, message, details);
export const versionConflict = (current: number) =>
  new AppError(ErrorCodes.VersionConflict, 409, 'Manifest đã được người khác cập nhật. Hãy tải lại bản mới nhất.', { currentVersion: current });
export const manifestInvalid = (problems: unknown) => new AppError(ErrorCodes.ManifestInvalid, 422, 'Manifest không hợp lệ', { problems });

/** Vi phạm unique (Prisma P2002 hoặc mã Postgres 23505), vd. unique index một phần `jobs_active_project_type_key`. */
export const isUniqueViolation = (err: unknown): boolean =>
  typeof err === 'object' && err !== null && 'code' in err && ['P2002', '23505'].includes(String((err as { code: unknown }).code));
