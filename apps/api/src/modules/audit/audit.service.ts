import { Inject, Injectable } from '@nestjs/common';
import { Prisma, type Db } from '@wp/db';
import { DB } from '../../infrastructure/database/database.module.js';

export interface AuditInput {
  actorId: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  projectId?: string;
  /** Không bao giờ truyền secret hoặc token vào đây. */
  changes?: Prisma.InputJsonValue;
}

@Injectable()
export class AuditService {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** Ghi audit; truyền `tx` để ghi cùng transaction với thay đổi nghiệp vụ. */
  record(input: AuditInput, tx: Prisma.TransactionClient | Db = this.db) {
    return tx.auditLog.create({
      data: {
        actorId: input.actorId,
        action: input.action,
        resourceType: input.resourceType,
        resourceId: input.resourceId ?? null,
        projectId: input.projectId ?? null,
        changes: input.changes ?? Prisma.JsonNull,
      },
    });
  }

  listForProject(projectId: string, limit: number) {
    return this.db.auditLog.findMany({ where: { projectId }, orderBy: { id: 'desc' }, take: limit });
  }
}
