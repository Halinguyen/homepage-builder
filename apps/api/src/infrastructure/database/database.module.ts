import { Global, Inject, Module, type OnApplicationShutdown } from '@nestjs/common';
import { createDb, type Db } from '@wp/db';
import { ENV, type Env } from '../../config/env.js';

export const DB = Symbol('DB');

@Global()
@Module({
  providers: [{ provide: DB, inject: [ENV], useFactory: (env: Env) => createDb(env.DATABASE_URL) }],
  exports: [DB],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(DB) private readonly db: Db) {}

  async onApplicationShutdown(): Promise<void> {
    await this.db.$disconnect();
  }
}
