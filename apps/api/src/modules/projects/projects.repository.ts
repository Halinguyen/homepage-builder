import { Inject, Injectable } from '@nestjs/common';
import type { Db, Prisma, Project } from '@wp/db';
import { DB } from '../../infrastructure/database/database.module.js';

/** Truy cập bảng `projects`. Module khác không đọc/ghi trực tiếp bảng này mà đi qua ProjectsService. */
@Injectable()
export class ProjectsRepository {
  constructor(@Inject(DB) private readonly db: Db) {}

  findById(id: string): Promise<Project | null> {
    return this.db.project.findUnique({ where: { id } });
  }

  page(limit: number, cursor: string | undefined): Promise<Project[]> {
    return this.db.project.findMany({ where: cursor ? { id: { lt: cursor } } : {}, orderBy: { id: 'desc' }, take: limit + 1 });
  }

  /**
   * Khoá dòng project trong transaction để tuần tự hoá thao tác cùng project
   * (ví dụ hai deployment đồng thời). Tự giải phóng khi transaction kết thúc.
   */
  async lock(tx: Prisma.TransactionClient, id: string): Promise<void> {
    await tx.$queryRaw`SELECT id FROM projects WHERE id = ${id}::uuid FOR UPDATE`;
  }
}
