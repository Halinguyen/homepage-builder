import 'reflect-metadata';
import './config/load-dotenv.js';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { authConfig } from './modules/auth/auth.config.js';
import { loadEnv } from './config/env.js';
import { AppLogger } from './infrastructure/observability/logger.js';

async function bootstrap(): Promise<void> {
  const env = loadEnv(); // dừng ngay nếu cấu hình sai
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bufferLogs: true });
  app.useLogger(app.get(AppLogger));

  // Phiên nằm trong cookie HttpOnly: bật credentials và chỉ liệt kê origin cụ thể (không dùng '*'). CSRF: xem AuthGuard.
  app.enableCors({ origin: authConfig().allowedOrigins, credentials: true });
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.enableShutdownHooks();

  await app.listen(env.API_PORT);
}

await bootstrap();
