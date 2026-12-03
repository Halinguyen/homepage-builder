import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import type { Db } from '@wp/db';
import { DB } from '../../infrastructure/database/database.module.js';
import { OBJECT_STORAGE, type ObjectStorage } from '../../infrastructure/storage/object-storage.js';
import { Public } from '../auth/auth.decorators.js';

type Check = 'ok' | 'fail';

const withTimeout = <T>(p: Promise<T>, ms = 3000): Promise<T> =>
  Promise.race([p, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);

@Controller()
export class HealthController {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
  ) {}

  /** Liveness: process còn sống. Không chạm hạ tầng để không bị restart oan khi DB chập chờn. */
  @Public()
  @Get('healthz')
  live() {
    return { status: 'ok' };
  }

  /** Readiness: sẵn sàng nhận request khi DB (cũng là hàng đợi job) và object storage đều trả lời. */
  @Public()
  @Get('readyz')
  async ready() {
    const run = async (fn: () => Promise<unknown>): Promise<Check> => withTimeout(fn()).then(() => 'ok' as const, () => 'fail' as const);
    const [database, storage] = await Promise.all([run(() => this.db.$queryRaw`SELECT 1`), run(() => this.storage.ping())]);
    const checks = { database, storage };
    const ok = Object.values(checks).every((c) => c === 'ok');
    // Chỉ trả trạng thái từng thành phần, không trả thông điệp lỗi (có thể chứa địa chỉ nội bộ).
    if (!ok) throw new ServiceUnavailableException({ status: 'unavailable', checks });
    return { status: 'ok', checks };
  }
}
