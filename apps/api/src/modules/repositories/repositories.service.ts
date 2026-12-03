import { Inject, Injectable } from '@nestjs/common';
import { gitProviderSchema, type CreateRepositoryInput, type Page, type PaginationQuery, type RepositoryDto } from '@wp/contracts';
import type { Db, Repository } from '@wp/db';
import { decodeCursor, toPage } from '../../common/pagination.js';
import { DB } from '../../infrastructure/database/database.module.js';
import { AuditService } from '../audit/audit.service.js';

export const toRepositoryDto = (r: Repository): RepositoryDto => ({
  id: r.id,
  name: r.name,
  provider: gitProviderSchema.parse(r.provider),
  remoteUrl: r.remoteUrl,
  defaultBranch: r.defaultBranch,
  createdAt: r.createdAt.toISOString(),
  updatedAt: r.updatedAt.toISOString(),
});

@Injectable()
export class RepositoriesService {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly audit: AuditService,
  ) {}

  async create(input: CreateRepositoryInput, actorId: string): Promise<RepositoryDto> {
    const repo = await this.db.$transaction(async (tx) => {
      const created = await tx.repository.create({
        data: { name: input.name, provider: input.provider, remoteUrl: input.remoteUrl, defaultBranch: input.defaultBranch, credentialRef: input.credentialRef ?? null },
      });
      await this.audit.record({ actorId, action: 'repository.created', resourceType: 'repository', resourceId: created.id, changes: { name: input.name, provider: input.provider } }, tx);
      return created;
    });
    return toRepositoryDto(repo);
  }

  async list(q: PaginationQuery): Promise<Page<RepositoryDto>> {
    const cursor = decodeCursor(q.cursor);
    const rows = await this.db.repository.findMany({ where: cursor ? { id: { lt: cursor } } : {}, orderBy: { id: 'desc' }, take: q.limit + 1 });
    return toPage(rows, q.limit, toRepositoryDto);
  }
}
