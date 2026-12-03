import { Inject, Injectable } from '@nestjs/common';
import { detectedAssetSlots, ErrorCodes, type UploadSessionDto, type UploadSessionRequest } from '@wp/contracts';
import type { Asset, Db } from '@wp/db';
import { AppError, notFound } from '../../common/errors.js';
import { ENV, type Env } from '../../config/env.js';
import { DB } from '../../infrastructure/database/database.module.js';
import { OBJECT_STORAGE, type ObjectStorage } from '../../infrastructure/storage/object-storage.js';
import { AuditService } from '../audit/audit.service.js';
import { ManifestsService } from '../manifests/manifests.service.js';
import { AdapterRegistry } from '../templates/adapter-registry.js';
import { ProjectsService } from '../projects/projects.service.js';
import { detectMime, EXTENSION_BY_MIME, SIGNATURE_BYTES, UPLOADABLE_MIME } from './file-signature.js';

const UPLOAD_URL_TTL_SECONDS = 600;
const MAX_ASSETS_PER_PROJECT = 500;

export interface AssetDto {
  id: string;
  assetKey: string;
  objectKey: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  status: string;
  /** `upload` | `ai`. */
  source: string;
  createdAt: string;
}

const toAssetDto = (a: Asset): AssetDto => ({
  id: a.id,
  assetKey: a.assetKey,
  objectKey: a.objectKey,
  originalFilename: a.originalFilename,
  mimeType: a.mimeType,
  sizeBytes: Number(a.sizeBytes),
  status: a.status,
  source: a.source,
  createdAt: a.createdAt.toISOString(),
});

@Injectable()
export class AssetsService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(ENV) private readonly env: Env,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
    private readonly projects: ProjectsService,
    private readonly adapters: AdapterRegistry,
    private readonly audit: AuditService,
    private readonly manifests: ManifestsService,
  ) {}

  /**
   * Bước 1-3 của luồng upload (KIEN_TRUC 9.1): kiểm quyền/giới hạn, sinh object key Ở SERVER, cấp presigned PUT.
   * Tên file gốc chỉ là metadata, không bao giờ nằm trong đường dẫn.
   */
  async createUploadSession(projectId: string, input: UploadSessionRequest, actorId: string): Promise<UploadSessionDto> {
    const project = await this.projects.mustFind(projectId);
    if (!(UPLOADABLE_MIME as readonly string[]).includes(input.mimeType)) {
      throw new AppError(ErrorCodes.Validation, 400, `Loại file không được phép. Cho phép: ${UPLOADABLE_MIME.join(', ')}`);
    }
    if (input.sizeBytes > this.env.ASSET_MAX_BYTES) {
      throw new AppError(ErrorCodes.Validation, 400, `File vượt giới hạn ${this.env.ASSET_MAX_BYTES} byte`);
    }

    // Slot phải do adapter của template khai báo, hoặc do job analyze nhận diện được từ source đã pin; và nhận MIME này.
    const template = await this.db.template.findUnique({ where: { id: project.templateId } });
    const slot = (template && this.adapters.get(template.adapterKey)?.capabilities.assetSlots[input.assetKey]) || detectedAssetSlots(project.analysis)[input.assetKey];
    if (!slot) throw new AppError(ErrorCodes.Validation, 400, 'Slot không được template hỗ trợ');
    if (!slot.acceptedMime.includes(input.mimeType)) throw new AppError(ErrorCodes.Validation, 400, `Slot chỉ nhận ${slot.acceptedMime.join(', ')}`);
    // Slot trong nhóm đã gộp: ảnh sẽ áp cho mọi thành viên nên phải hợp với tất cả (giao acceptedMime).
    const group = await this.manifests.mergedGroupOf(projectId, project.analysis, input.assetKey);
    if (group && !group.acceptedMime.includes(input.mimeType)) {
      throw new AppError(
        ErrorCodes.Validation,
        400,
        `Slot thuộc nhóm "${group.name}": ${group.refusing(input.mimeType).join(', ')} không nhận ${input.mimeType}. Nhóm chỉ nhận ${group.acceptedMime.join(', ') || '(không có định dạng chung)'}`,
      );
    }

    if ((await this.db.asset.count({ where: { projectId } })) >= MAX_ASSETS_PER_PROJECT) {
      throw new AppError(ErrorCodes.Conflict, 409, 'Project đã đạt số asset tối đa');
    }

    const assetId = crypto.randomUUID();
    const objectKey = `projects/${projectId}/assets/${assetId}.${EXTENSION_BY_MIME[input.mimeType]}`;
    const asset = await this.db.asset.create({
      data: {
        id: assetId,
        projectId,
        assetKey: input.assetKey,
        objectKey,
        originalFilename: Array.from(input.filename).filter((ch) => ch.charCodeAt(0) > 0x1f).join('').slice(0, 255), // bỏ ký tự điều khiển U+0000–U+001F
        mimeType: input.mimeType,
        sizeBytes: BigInt(input.sizeBytes),
        checksum: input.checksum ?? null,
      },
    });
    await this.audit.record({ actorId, action: 'asset.upload_requested', resourceType: 'asset', resourceId: asset.id, projectId, changes: { assetKey: input.assetKey, mimeType: input.mimeType, sizeBytes: input.sizeBytes } });

    const uploadUrl = await this.storage.presignPut({ key: objectKey, contentType: input.mimeType, contentLength: input.sizeBytes, expiresInSeconds: UPLOAD_URL_TTL_SECONDS });
    return { assetId: asset.id, objectKey, uploadUrl, expiresAt: new Date(Date.now() + UPLOAD_URL_TTL_SECONDS * 1000).toISOString() };
  }

  /**
   * Bước 4-5: sau khi client upload xong, kiểm object có thật, đúng kích thước đã khai và đúng file signature.
   * Sai thì xoá object và đánh dấu REJECTED. Đúng thì READY (chỉ asset READY mới được manifest tham chiếu).
   */
  async complete(projectId: string, assetId: string, actorId: string): Promise<AssetDto> {
    const asset = await this.db.asset.findFirst({ where: { id: assetId, projectId } });
    if (!asset) throw notFound('Asset');
    if (asset.status === 'READY') return toAssetDto(asset);
    if (asset.status !== 'PENDING') throw new AppError(ErrorCodes.Conflict, 409, `Asset đang ở trạng thái ${asset.status}`);

    const head = await this.storage.head(asset.objectKey);
    if (!head) throw new AppError(ErrorCodes.Validation, 400, 'Chưa thấy file được upload');

    const reject = async (message: string): Promise<never> => {
      await this.storage.delete(asset.objectKey).catch(() => undefined);
      await this.db.asset.update({ where: { id: asset.id }, data: { status: 'REJECTED' } });
      await this.audit.record({ actorId, action: 'asset.rejected', resourceType: 'asset', resourceId: asset.id, projectId, changes: { reason: message } });
      throw new AppError(ErrorCodes.Validation, 400, message);
    };

    if (head.sizeBytes !== Number(asset.sizeBytes)) return reject('Kích thước file không khớp với khai báo');
    if (head.sizeBytes > this.env.ASSET_MAX_BYTES) return reject('File vượt giới hạn cho phép');
    const bytes = await this.storage.readHead(asset.objectKey, SIGNATURE_BYTES);
    const detected = bytes ? detectMime(bytes) : null;
    // mp4 và avif cùng họ `ftyp`: chấp nhận khi loại nhận diện nằm trong cùng nhóm với MIME đã khai.
    const sameFamily = detected === asset.mimeType || (detected === 'video/mp4' && asset.mimeType === 'image/avif');
    if (!detected || !sameFamily) return reject('Nội dung file không khớp loại đã khai báo');

    const ready = await this.db.asset.update({ where: { id: asset.id }, data: { status: 'READY' } });
    await this.audit.record({ actorId, action: 'asset.ready', resourceType: 'asset', resourceId: asset.id, projectId });
    return toAssetDto(ready);
  }

  /** objectKey -> id của asset READY thuộc project (module slots dùng để gắn assetId vào giá trị manifest). */
  async readyIdsByObjectKey(projectId: string, objectKeys: string[]): Promise<Map<string, string>> {
    if (objectKeys.length === 0) return new Map();
    const rows = await this.db.asset.findMany({ where: { projectId, status: 'READY', objectKey: { in: objectKeys } }, select: { id: true, objectKey: true } });
    return new Map(rows.map((r) => [r.objectKey, r.id]));
  }

  async list(projectId: string): Promise<{ items: AssetDto[] }> {
    await this.projects.mustFind(projectId);
    const rows = await this.db.asset.findMany({ where: { projectId, status: { not: 'REJECTED' } }, orderBy: { id: 'desc' }, take: 200 });
    return { items: rows.map(toAssetDto) };
  }
}
