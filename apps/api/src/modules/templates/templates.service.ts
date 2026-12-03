import { Inject, Injectable } from '@nestjs/common';
import { ErrorCodes, templateStatusSchema, type CreateTemplateInput, type Page, type PaginationQuery, type TemplateCapabilitiesDto, type TemplateDto } from '@wp/contracts';
import { Prisma, type Db, type Template } from '@wp/db';
import type { TemplateAdapter } from '@wp/manifest';
import { AppError, isUniqueViolation } from '../../common/errors.js';
import { decodeCursor, toPage } from '../../common/pagination.js';
import { DB } from '../../infrastructure/database/database.module.js';
import { AuditService } from '../audit/audit.service.js';
import { AdapterRegistry } from './adapter-registry.js';

export const toTemplateDto = (t: Template): TemplateDto => ({
  id: t.id,
  repositoryId: t.repositoryId,
  name: t.name,
  adapterKey: t.adapterKey,
  adapterVersion: t.adapterVersion,
  manifestSchemaVersion: t.manifestSchemaVersion,
  status: templateStatusSchema.parse(t.status),
});

/** Chỉ đưa ra phần editor cần; bỏ build/start command, requiredEnv, healthCheckPath. */
export const toCapabilitiesDto = (templateId: string, a: TemplateAdapter): TemplateCapabilitiesDto => ({
  templateId,
  adapterKey: a.key,
  adapterVersion: a.version,
  themeTokens: [...a.capabilities.themeTokens],
  contentKeys: [...a.capabilities.contentKeys],
  assetSlots: Object.fromEntries(
    Object.entries(a.capabilities.assetSlots).map(([k, s]) => [k, { acceptedMime: [...s.acceptedMime], ...(s.description ? { description: s.description } : {}) }]),
  ),
  metadataTargets: [...a.capabilities.metadataTargets],
  supportsCustomCss: a.capabilities.supportsCustomCss,
  supportsLocales: a.capabilities.supportsLocales,
});

@Injectable()
export class TemplatesService {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly adapters: AdapterRegistry,
    private readonly audit: AuditService,
  ) {}

  async create(input: CreateTemplateInput, actorId: string): Promise<TemplateDto> {
    const adapter = this.adapters.get(input.adapterKey);
    if (!adapter) {
      throw new AppError(ErrorCodes.Validation, 400, `adapterKey không được hỗ trợ. Có: ${this.adapters.keys().join(', ')}`);
    }
    const repo = await this.db.repository.findUnique({ where: { id: input.repositoryId } });
    if (!repo) throw new AppError(ErrorCodes.NotFound, 404, 'Repository không tồn tại');

    const t = await this.db.$transaction(async (tx) => {
      const created = await tx.template.create({
        data: {
          repositoryId: input.repositoryId,
          name: input.name,
          adapterKey: input.adapterKey,
          // Phiên bản adapter thực tế trong build, không tin client.
          adapterVersion: adapter.version,
          manifestSchemaVersion: input.manifestSchemaVersion,
          config: input.config as Prisma.InputJsonValue,
        },
      });
      await this.audit.record({ actorId, action: 'template.created', resourceType: 'template', resourceId: created.id, changes: { adapterKey: input.adapterKey } }, tx);
      return created;
    }).catch((err: unknown) => {
      if (isUniqueViolation(err)) throw new AppError(ErrorCodes.Conflict, 409, 'Repository này đã có template dùng adapter này');
      throw err;
    });
    return toTemplateDto(t);
  }

  /** Capabilities của adapter mà template đang dùng (lấy từ build, không từ DB). */
  async capabilities(id: string): Promise<TemplateCapabilitiesDto> {
    const t = await this.db.template.findUnique({ where: { id } });
    if (!t) throw new AppError(ErrorCodes.NotFound, 404, 'Template không tồn tại');
    const adapter = this.adapters.get(t.adapterKey);
    if (!adapter) throw new AppError(ErrorCodes.NotFound, 404, `Adapter \`${t.adapterKey}\` không có trong build này`);
    return toCapabilitiesDto(t.id, adapter);
  }

  async list(q: PaginationQuery): Promise<Page<TemplateDto>> {
    const cursor = decodeCursor(q.cursor);
    const rows = await this.db.template.findMany({ where: cursor ? { id: { lt: cursor } } : {}, orderBy: { id: 'desc' }, take: q.limit + 1 });
    return toPage(rows, q.limit, toTemplateDto);
  }
}
