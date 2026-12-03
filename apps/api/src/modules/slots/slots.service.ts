import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { ErrorCodes, projectAnalysisSchema, type ProjectSlotsResponse, type SlotsQuery } from '@wp/contracts';
import { validateManifest, type ProjectManifest } from '@wp/manifest';
import { AppError } from '../../common/errors.js';
import { OBJECT_STORAGE, type ObjectStorage } from '../../infrastructure/storage/object-storage.js';
import { AssetsService } from '../assets/assets.service.js';
import { ManifestsService } from '../manifests/manifests.service.js';
import { ProjectsService } from '../projects/projects.service.js';
import { buildSlotsView, objectKeysToSign } from './slots.view.js';

/** URL ảnh sống 1 giờ; ETag đổi mỗi 30 phút nên client giữ bản cache luôn có URL còn ít nhất 30 phút. */
const URL_TTL_SECONDS = 3600;
const ETAG_WINDOW_MS = 30 * 60 * 1000;

export type SlotsResult = { notModified: true; etag: string } | { notModified: false; etag: string; body: ProjectSlotsResponse };

@Injectable()
export class SlotsService {
  constructor(
    private readonly projects: ProjectsService,
    private readonly manifests: ManifestsService,
    private readonly assets: AssetsService,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
  ) {}

  async get(projectId: string, query: SlotsQuery, ifNoneMatch: string | undefined, now = Date.now()): Promise<SlotsResult> {
    const project = await this.projects.mustFind(projectId);
    const parsed = project.analysis ? projectAnalysisSchema.safeParse(project.analysis) : null;
    const analysis = parsed?.success ? parsed.data : null;
    if (!analysis?.assetMap) {
      throw new AppError(ErrorCodes.AnalysisNotReady, 409, 'Chưa có kết quả nhận diện asset cho project này', {
        projectStatus: project.status,
        analysisStatus: analysis?.status ?? (project.analysis ? 'unreadable' : null),
        warnings: analysis?.warnings ?? [],
      });
    }

    const current = await this.manifests.currentOrNull(projectId);
    const manifestVersion = current?.version ?? 0;
    const etag = `W/"${createHash('sha256')
      .update(JSON.stringify([projectId, analysis.sourceCommitSha, analysis.analyzedAt, manifestVersion, query, Math.floor(now / ETAG_WINDOW_MS)]))
      .digest('base64url')
      .slice(0, 27)}"`;
    if (ifNoneMatch && ifNoneMatch.split(',').map((s) => s.trim()).includes(etag)) return { notModified: true, etag };

    // Manifest đã lưu luôn qua validate khi ghi; parse lại để có kiểu và tự migrate nếu schema cũ.
    const v = current ? validateManifest(current.manifest) : null;
    const manifest: ProjectManifest | null = v?.ok ? v.manifest : null;

    const keys = objectKeysToSign(analysis.assetMap, manifest, query);
    const urlByObjectKey = new Map(await Promise.all(keys.map(async (key) => [key, await this.storage.presignGet({ key, expiresInSeconds: URL_TTL_SECONDS })] as const)));
    const manifestKeys = manifest ? Object.values(manifest.assets).map((a) => a.objectKey) : [];
    const assetIdByObjectKey = await this.assets.readyIdsByObjectKey(projectId, manifestKeys);

    const body = buildSlotsView({
      projectId,
      sourceCommitSha: analysis.sourceCommitSha,
      analyzedAt: analysis.analyzedAt,
      analysisWarnings: analysis.warnings,
      assetMap: analysis.assetMap,
      manifestVersion,
      manifest,
      assetIdByObjectKey,
      urlByObjectKey,
      urlsExpireAt: new Date(now + URL_TTL_SECONDS * 1000).toISOString(),
      query,
    });
    return { notModified: false, etag, body };
  }
}
