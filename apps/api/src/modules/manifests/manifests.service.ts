import { Inject, Injectable } from '@nestjs/common';
import {
  detectedAssetSlots,
  effectiveSlotGroups,
  EMPTY_SLOT_GROUPS,
  ErrorCodes,
  intersectAcceptedMime,
  slotGroupName,
  slotNameOf,
  projectAnalysisSchema,
  type AssetMap,
  type ManifestVersionDto,
  type Page,
  type PaginationQuery,
  type ProjectSlotGroups,
  type PutManifestInput,
} from '@wp/contracts';
import type { Db, Prisma, ProjectManifest } from '@wp/db';
import { validateManifest, type ManifestProblem, type ProjectManifest as Manifest } from '@wp/manifest';
import { AppError, manifestInvalid, notFound, versionConflict } from '../../common/errors.js';
import { decodeCursor, toPage } from '../../common/pagination.js';
import { DB } from '../../infrastructure/database/database.module.js';
import { AuditService } from '../audit/audit.service.js';
import { ProjectsRepository } from '../projects/projects.repository.js';
import { ProjectsService } from '../projects/projects.service.js';
import { propagateGroupAssets } from '../slots/slot-group-assets.js';
import { AdapterRegistry } from '../templates/adapter-registry.js';

export const toManifestDto = (m: ProjectManifest): ManifestVersionDto => ({
  id: m.id,
  projectId: m.projectId,
  version: m.version,
  schemaVersion: m.schemaVersion,
  manifest: m.manifest,
  createdBy: m.createdBy,
  createdAt: m.createdAt.toISOString(),
});

@Injectable()
export class ManifestsService {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly projects: ProjectsService,
    private readonly projectsRepo: ProjectsRepository,
    private readonly adapters: AdapterRegistry,
    private readonly audit: AuditService,
  ) {}

  async current(projectId: string): Promise<ManifestVersionDto> {
    await this.projects.mustFind(projectId);
    const m = await this.db.projectManifest.findFirst({ where: { projectId }, orderBy: { version: 'desc' } });
    if (!m) throw notFound('Manifest');
    return toManifestDto(m);
  }

  /** Manifest mới nhất, hoặc null nếu project chưa có version nào (module khác dùng, không ném 404). */
  async currentOrNull(projectId: string): Promise<ManifestVersionDto | null> {
    const m = await this.db.projectManifest.findFirst({ where: { projectId }, orderBy: { version: 'desc' } });
    return m ? toManifestDto(m) : null;
  }

  async byVersion(projectId: string, version: number): Promise<ManifestVersionDto> {
    const m = await this.db.projectManifest.findUnique({ where: { projectId_version: { projectId, version } } });
    if (!m) throw notFound('Manifest version');
    return toManifestDto(m);
  }

  async history(projectId: string, q: PaginationQuery): Promise<Page<ManifestVersionDto>> {
    await this.projects.mustFind(projectId);
    const cursor = decodeCursor(q.cursor);
    const rows = await this.db.projectManifest.findMany({ where: { projectId, ...(cursor ? { id: { lt: cursor } } : {}) }, orderBy: { id: 'desc' }, take: q.limit + 1 });
    return toPage(rows, q.limit, toManifestDto);
  }

  /**
   * Tạo version mới (KIEN_TRUC 14.3). Version cũ là snapshot bất biến, không bao giờ bị ghi đè.
   *  1. Validate schema + CSS policy  2. Khớp project/commit  3. Adapter capability  4. Tham chiếu asset
   *  5. Transaction: khoá project, kiểm `expectedVersion` (optimistic concurrency), ghi version + audit.
   */
  async put(projectId: string, input: PutManifestInput, actorId: string): Promise<ManifestVersionDto> {
    const project = await this.projects.mustFind(projectId);

    const result = validateManifest(input.manifest);
    if (!result.ok) throw manifestInvalid(result.problems);
    let manifest = result.manifest;

    const problems: ManifestProblem[] = [];
    // Nhóm slot đã gộp: ảnh đổi ở một thành viên được chép cho cả nhóm (so với version hiện tại).
    // Version đã cũ thì bỏ qua (transaction bên dưới trả 409 VERSION_CONFLICT).
    const assetMap = assetMapOf(project.analysis);
    const prev = assetMap ? await this.currentOrNull(projectId) : null;
    if (assetMap && (prev?.version ?? 0) === input.expectedVersion) {
      const prevAssets = (prev?.manifest as Manifest | undefined)?.assets ?? {};
      const groups = effectiveSlotGroups(assetMap, manifest.slotGroups);
      const r = propagateGroupAssets(prevAssets, manifest.assets, groups, new Map(assetMap.slots.map((s) => [s.key, s])));
      problems.push(...r.problems);
      manifest = { ...manifest, assets: r.assets };
    }
    if (manifest.projectId !== projectId) problems.push({ path: 'projectId', message: 'projectId không khớp project trong URL' });
    if (!project.sourceCommitSha) {
      throw new AppError(ErrorCodes.Conflict, 409, 'Project chưa clone nên chưa có commit để gắn manifest. Hãy clone trước.');
    }
    if (manifest.source.commitSha !== project.sourceCommitSha) problems.push({ path: 'source.commitSha', message: 'Phải đúng commit đã pin của project' });

    problems.push(...(await this.checkAdapter(project.templateId, projectId, manifest, project.analysis)));
    problems.push(...(await this.checkAssetReferences(projectId, manifest)));
    if (problems.length > 0) throw manifestInvalid(problems);

    const saved = await this.db.$transaction(async (tx) => {
      await this.projectsRepo.lock(tx, projectId);
      const latest = await tx.projectManifest.findFirst({ where: { projectId }, orderBy: { version: 'desc' }, select: { version: true } });
      const currentVersion = latest?.version ?? 0;
      if (input.expectedVersion !== currentVersion) throw versionConflict(currentVersion);

      const created = await tx.projectManifest.create({
        data: { projectId, version: currentVersion + 1, schemaVersion: manifest.schemaVersion, manifest: manifest as unknown as Prisma.InputJsonValue, createdBy: actorId },
      });
      await this.audit.record({ actorId, action: 'manifest.saved', resourceType: 'manifest', resourceId: created.id, projectId, changes: { fromVersion: currentVersion, toVersion: created.version } }, tx);
      return created;
    });
    return toManifestDto(saved);
  }

  /**
   * Nhóm đã gộp chứa `slotKey` theo manifest hiện tại (null nếu không thuộc nhóm nào): tên, MIME chung và thành viên
   * không nhận MIME nào (để báo rõ khi từ chối upload).
   */
  async mergedGroupOf(projectId: string, analysis: unknown, slotKey: string): Promise<{ name: string; slotKeys: string[]; acceptedMime: string[]; refusing: (mime: string) => string[] } | null> {
    const assetMap = assetMapOf(analysis);
    if (!assetMap) return null;
    const cur = await this.currentOrNull(projectId);
    const parsed = cur ? validateManifest(cur.manifest) : null;
    const g = effectiveSlotGroups(assetMap, parsed?.ok ? parsed.manifest.slotGroups : null).find((x) => x.slotKeys.includes(slotKey));
    if (!g) return null;
    const byKey = new Map(assetMap.slots.map((s) => [s.key, s]));
    const members = g.slotKeys.map((k) => byKey.get(k)!);
    return {
      name: slotGroupName(slotNameOf(members[0]!), members.length),
      slotKeys: [...g.slotKeys],
      acceptedMime: intersectAcceptedMime(members),
      refusing: (mime) => members.filter((m) => !m.acceptedMime.includes(mime)).map(slotNameOf),
    };
  }

  /**
   * Đổi nhóm slot đã gộp (`manifest.slotGroups`) và lưu thành version manifest mới, trong một transaction có khoá project
   * (không cần `expectedVersion`: đọc-sửa-ghi nằm trong khoá). Project chưa có manifest thì tạo version 1 từ manifest rỗng.
   * `mutate` nhận nhóm hiện tại + asset map, trả nhóm mới (ném lỗi để huỷ). Ghi audit `audit.action`.
   */
  async saveSlotGroups<R>(
    projectId: string,
    actorId: string,
    mutate: (groups: ProjectSlotGroups, assetMap: AssetMap) => { groups: ProjectSlotGroups; result: R },
    audit: { action: string; changes: Record<string, unknown> },
  ): Promise<{ version: number; result: R }> {
    const project = await this.projects.mustFind(projectId);
    const assetMap = assetMapOf(project.analysis);
    if (!assetMap) throw new AppError(ErrorCodes.AnalysisNotReady, 409, 'Chưa có kết quả nhận diện asset cho project này');
    if (!project.sourceCommitSha) throw new AppError(ErrorCodes.Conflict, 409, 'Project chưa clone nên chưa có commit để gắn manifest. Hãy clone trước.');
    const template = await this.db.template.findUnique({ where: { id: project.templateId }, select: { repositoryId: true } });
    if (!template) throw notFound('Template');

    return this.db.$transaction(async (tx) => {
      await this.projectsRepo.lock(tx, projectId);
      const latest = await tx.projectManifest.findFirst({ where: { projectId }, orderBy: { version: 'desc' } });
      const currentVersion = latest?.version ?? 0;
      const base: unknown = latest?.manifest ?? { schemaVersion: 1, projectId, source: { repositoryId: template.repositoryId, commitSha: project.sourceCommitSha } };
      const parsed = validateManifest(base);
      if (!parsed.ok) throw manifestInvalid(parsed.problems);
      const { groups, result } = mutate(parsed.manifest.slotGroups ?? EMPTY_SLOT_GROUPS, assetMap);
      const next = validateManifest({ ...parsed.manifest, slotGroups: groups });
      if (!next.ok) throw manifestInvalid(next.problems);

      const created = await tx.projectManifest.create({
        data: { projectId, version: currentVersion + 1, schemaVersion: next.manifest.schemaVersion, manifest: next.manifest as unknown as Prisma.InputJsonValue, createdBy: actorId },
      });
      await this.audit.record(
        { actorId, action: audit.action, resourceType: 'manifest', resourceId: created.id, projectId, changes: { fromVersion: currentVersion, toVersion: created.version, ...audit.changes } as Prisma.InputJsonValue },
        tx,
      );
      return { version: created.version, result };
    });
  }

  /**
   * Slot adapter khai báo do adapter tự kiểm. Slot chỉ có trong kết quả nhận diện (`analysis.assetMap`) được kiểm ở đây
   * (MIME theo luật của detector) rồi tách khỏi manifest trước khi đưa cho adapter, để adapter không coi là slot lạ.
   */
  private async checkAdapter(templateId: string, projectId: string, manifest: Manifest, analysis: unknown): Promise<ManifestProblem[]> {
    const template = await this.db.template.findUnique({ where: { id: templateId } });
    const adapter = template && this.adapters.get(template.adapterKey);
    if (!adapter) return [{ path: 'template', message: 'Adapter của template không có trong hệ thống' }];

    const detected = detectedAssetSlots(analysis);
    const problems: ManifestProblem[] = [];
    const forAdapter: Manifest['assets'] = {};
    for (const [key, asset] of Object.entries(manifest.assets)) {
      const rule = adapter.capabilities.assetSlots[key] ? undefined : detected[key];
      if (!rule) forAdapter[key] = asset;
      else if (!rule.acceptedMime.includes(asset.mimeType)) problems.push({ path: `assets.${key}.mimeType`, message: `Slot chỉ nhận ${rule.acceptedMime.join(', ')}` });
    }

    const r = await adapter.validateManifest({ ...manifest, assets: forAdapter }, {
      projectId,
      readAsset: () => Promise.reject(new Error('Không đọc asset khi validate')),
      log: () => undefined,
    });
    return r.ok ? problems : [...problems, ...r.problems];
  }

  /** Mọi object key phải thuộc project này và có bản ghi asset đã kiểm (READY). Chặn trỏ sang project khác. */
  private async checkAssetReferences(projectId: string, manifest: Manifest): Promise<ManifestProblem[]> {
    const refs = new Map<string, string>(); // objectKey -> path
    for (const [slot, a] of Object.entries(manifest.assets)) refs.set(a.objectKey, `assets.${slot}.objectKey`);
    for (const [page, m] of Object.entries(manifest.metadata)) if (m.ogImage) refs.set(m.ogImage, `metadata.${page}.ogImage`);
    if (refs.size === 0) return [];

    const prefix = `projects/${projectId}/assets/`;
    const problems: ManifestProblem[] = [];
    const known = await this.db.asset.findMany({ where: { projectId, status: 'READY', objectKey: { in: [...refs.keys()] } }, select: { objectKey: true } });
    const ready = new Set(known.map((a) => a.objectKey));
    for (const [key, path] of refs) {
      if (!key.startsWith(prefix)) problems.push({ path, message: `objectKey phải nằm dưới ${prefix}` });
      else if (!ready.has(key)) problems.push({ path, message: 'Asset chưa được upload hoặc chưa qua kiểm tra' });
    }
    return problems;
  }
}

/** Asset map trong `projects.analysis`; null khi chưa có hoặc không đọc được. */
function assetMapOf(analysis: unknown): AssetMap | null {
  const parsed = analysis ? projectAnalysisSchema.safeParse(analysis) : null;
  return parsed?.success ? parsed.data.assetMap : null;
}
