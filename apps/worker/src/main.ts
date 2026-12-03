import 'reflect-metadata';
import './config/load-dotenv.js';
import { NestFactory } from '@nestjs/core';
import { loadEnv } from './config/env.js';
import { WorkerModule } from './worker.module.js';

async function bootstrap(): Promise<void> {
  loadEnv(); // dừng ngay nếu cấu hình sai
  // Application context: không mở HTTP port. Tiến trình chỉ nhận job từ bảng `jobs` (Postgres).
  const app = await NestFactory.createApplicationContext(WorkerModule);
  app.enableShutdownHooks(); // SIGTERM: JobPoller ngừng nhận job, chờ job đang chạy xong rồi đóng
}

await bootstrap();
