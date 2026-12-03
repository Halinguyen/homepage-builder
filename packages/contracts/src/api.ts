import { z } from 'zod';
import { idSchema, isoDateSchema, subjectIdSchema } from './common.js';
import {
  deploymentStatusSchema,
  gitProviderSchema,
  jobStatusSchema,
  jobTypeSchema,
  previewStatusSchema,
  projectStatusSchema,
  templateStatusSchema,
} from './enums.js';

// ---------- auth ----------

export const authUserSchema = z.object({
  id: subjectIdSchema,
  email: z.string(),
  name: z.string(),
  /** `code` = phần type của action IAM (`project:update` -> `project`), `actions` = các verb được phép. */
  permissions: z.array(z.object({ code: z.string(), actions: z.record(z.string(), z.boolean()) })),
});
export type AuthUser = z.infer<typeof authUserSchema>;

export const logoutResponseSchema = z.object({ ok: z.literal(true), logoutUrl: z.string().optional() });
export type LogoutResponse = z.infer<typeof logoutResponseSchema>;

// ---------- repositories ----------

export const createRepositorySchema = z.object({
  name: z.string().trim().min(1).max(120),
  provider: gitProviderSchema,
  remoteUrl: z
    .string()
    .url()
    .refine((u) => u.startsWith('https://'), 'Chỉ nhận https://'),
  defaultBranch: z.string().trim().min(1).max(120).default('main'),
  /** Tham chiếu secret manager, không phải token. */
  credentialRef: z.string().max(200).optional(),
});
export type CreateRepositoryInput = z.infer<typeof createRepositorySchema>;

export const repositorySchema = z.object({
  id: idSchema,
  name: z.string(),
  provider: gitProviderSchema,
  remoteUrl: z.string(),
  defaultBranch: z.string(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});
export type RepositoryDto = z.infer<typeof repositorySchema>;

// ---------- templates ----------

export const createTemplateSchema = z.object({
  repositoryId: idSchema,
  name: z.string().trim().min(1).max(120),
  adapterKey: z.string().regex(/^[a-z][a-z0-9-]{1,60}$/),
  adapterVersion: z.string().max(40).default('0.0.0'),
  manifestSchemaVersion: z.number().int().min(1).default(1),
  config: z.record(z.string(), z.unknown()).default({}),
});
export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;

export const templateSchema = z.object({
  id: idSchema,
  repositoryId: idSchema,
  name: z.string(),
  adapterKey: z.string(),
  adapterVersion: z.string(),
  manifestSchemaVersion: z.number().int(),
  status: templateStatusSchema,
});
export type TemplateDto = z.infer<typeof templateSchema>;

/**
 * Phần capabilities của adapter mà editor cần (gợi ý token/slot/key). Cố ý KHÔNG gồm build/start command,
 * requiredEnv, healthCheckPath: đó là chi tiết của execution plane.
 */
export const templateCapabilitiesSchema = z.object({
  templateId: idSchema,
  adapterKey: z.string(),
  adapterVersion: z.string(),
  themeTokens: z.array(z.string()),
  contentKeys: z.array(z.string()),
  assetSlots: z.record(z.string(), z.object({ acceptedMime: z.array(z.string()), description: z.string().optional() })),
  metadataTargets: z.array(z.string()),
  supportsCustomCss: z.boolean(),
  supportsLocales: z.boolean(),
});
export type TemplateCapabilitiesDto = z.infer<typeof templateCapabilitiesSchema>;

// ---------- projects ----------

/**
 * ID game trên VPlay Hub CMS (`GAMEHUBID` trong env của template, vd "35"): số nguyên dương 1–7 chữ số, lưu dạng chuỗi.
 * Người dùng chọn từ danh sách game Hub cho phép (`GET /api/v1/hub/games`), không nhập tay; API kiểm lại với Hub khi ghi.
 */
export const gameIdSchema = z
  .string()
  .trim()
  .regex(/^[1-9]\d{0,6}$/, 'Game ID là số nguyên dương, tối đa 7 chữ số');
export type GameId = z.infer<typeof gameIdSchema>;

/**
 * Kết quả kiểm GameId qua Hub CMS công khai (`/api/frontend/config?game_id=`).
 * - `ok: true`: game có thật (có logo, hoặc tên khác trang mặc định "Vplay").
 * - `ok: false`: Hub trả trang mặc định => id không có site trên Hub CMS.
 * - `ok: null`: Hub CMS lỗi/timeout/body lạ => không biết. Chỉ dùng để hiển thị tên/logo, không quyết định quyền.
 */
export const gameIdCheckSchema = z.union([
  z.object({ ok: z.literal(true), gameId: z.string(), siteName: z.string(), logoUrl: z.string().nullable() }),
  z.object({ ok: z.literal(false), gameId: z.string(), reason: z.string() }),
  z.object({ ok: z.null(), gameId: z.string(), reason: z.string() }),
]);
export type GameIdCheckResult = z.infer<typeof gameIdCheckSchema>;

export const createProjectSchema = z.object({
  name: z.string().trim().min(1).max(120),
  templateId: idSchema,
  /** Branch hoặc SHA; worker resolve ra SHA bất biến khi clone. */
  ref: z.string().trim().min(1).max(200).optional(),
  /** Phải nằm trong danh sách game Hub cho phép (không có -> 403, Hub chưa sẵn sàng -> 503). Bỏ trống = dữ liệu mẫu (mock). */
  gameId: gameIdSchema.optional(),
});
export type CreateProjectInput = z.infer<typeof createProjectSchema>;

/** PATCH /projects/:id. `gameId: null` = bỏ gắn game (về dữ liệu mẫu); gameId mới phải nằm trong danh sách Hub cho phép. Đổi gameId thì phải preview/deploy lại mới có hiệu lực. */
export const updateProjectSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    gameId: gameIdSchema.nullable().optional(),
  })
  .refine((v) => v.name !== undefined || v.gameId !== undefined, 'Cần ít nhất một trường để sửa');
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

export const projectSchema = z.object({
  id: idSchema,
  name: z.string(),
  templateId: idSchema,
  sourceCommitSha: z.string().nullable(),
  /** Null = chưa gắn game, preview/deploy dùng dữ liệu mẫu (`NEXT_PUBLIC_API_MODE=mock`). */
  gameId: z.string().nullable(),
  status: projectStatusSchema,
  createdBy: subjectIdSchema,
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});
export type ProjectDto = z.infer<typeof projectSchema>;

// ---------- VPlay Hub ----------

/**
 * Một game người dùng hiện tại được phép tạo website (GET /api/v1/hub/games). Danh sách lấy từ VPlay Hub
 * (`hub.vplay.vn/hub-api`); tên/logo bổ sung từ Hub CMS công khai khi có.
 * `cms`: `ok` = Hub CMS có site cho game này, `not_found` = Hub CMS trả trang mặc định, `unknown` = Hub CMS lỗi/timeout.
 */
export const hubGameSchema = z.object({
  gameId: z.string(),
  name: z.string(),
  logoUrl: z.string().nullable(),
  cms: z.enum(['ok', 'not_found', 'unknown']),
});
export type HubGameDto = z.infer<typeof hubGameSchema>;

export const hubGamesResponseSchema = z.object({ items: z.array(hubGameSchema) });
export type HubGamesResponse = z.infer<typeof hubGamesResponseSchema>;

// ---------- manifests ----------

export const manifestVersionSchema = z.object({
  id: idSchema,
  projectId: idSchema,
  version: z.number().int().min(1),
  schemaVersion: z.number().int().min(1),
  manifest: z.unknown(),
  createdBy: subjectIdSchema,
  createdAt: isoDateSchema,
});
export type ManifestVersionDto = z.infer<typeof manifestVersionSchema>;

export const putManifestSchema = z.object({
  /** Version hiện tại client đang sửa; 0 nếu chưa có manifest. */
  expectedVersion: z.number().int().min(0),
  manifest: z.unknown(),
});
export type PutManifestInput = z.infer<typeof putManifestSchema>;

// ---------- assets ----------

export const uploadSessionRequestSchema = z.object({
  /** Slot do adapter khai báo, ví dụ `home.hero`. */
  assetKey: z.string().regex(/^[a-z][a-zA-Z0-9_.-]{0,100}$/),
  filename: z.string().min(1).max(255),
  mimeType: z.string().max(100),
  sizeBytes: z.number().int().min(1),
  checksum: z.string().regex(/^[a-f0-9]{64}$/).optional(),
});
export type UploadSessionRequest = z.infer<typeof uploadSessionRequestSchema>;

export const uploadSessionSchema = z.object({
  assetId: idSchema,
  objectKey: z.string(),
  uploadUrl: z.string(),
  expiresAt: isoDateSchema,
});
export type UploadSessionDto = z.infer<typeof uploadSessionSchema>;

// ---------- jobs, preview, deployments ----------

export const jobSchema = z.object({
  id: idSchema,
  projectId: idSchema.nullable(),
  type: jobTypeSchema,
  status: jobStatusSchema,
  progress: z.number().int().min(0).max(100),
  errorCode: z.string().nullable(),
  errorMessage: z.string().nullable(),
  startedAt: isoDateSchema.nullable(),
  finishedAt: isoDateSchema.nullable(),
  createdAt: isoDateSchema,
});
export type JobDto = z.infer<typeof jobSchema>;

/** Phản hồi 202 của mọi lệnh bất đồng bộ. */
export const asyncCommandResponseSchema = z.object({
  jobId: idSchema,
  status: jobStatusSchema,
  statusUrl: z.string(),
});
export type AsyncCommandResponse = z.infer<typeof asyncCommandResponseSchema>;

/** Lệnh preview trả thêm id phiên preview để FE đọc previewUrl khi job xong. */
export const previewCommandResponseSchema = asyncCommandResponseSchema.extend({ previewSessionId: idSchema });
export type PreviewCommandResponse = z.infer<typeof previewCommandResponseSchema>;

/** Lệnh deploy/rollback trả thêm id deployment. */
export const deploymentCommandResponseSchema = asyncCommandResponseSchema.extend({ deploymentId: idSchema });
export type DeploymentCommandResponse = z.infer<typeof deploymentCommandResponseSchema>;

export const previewRequestSchema = z.object({ manifestVersion: z.number().int().min(1) });
export type PreviewRequest = z.infer<typeof previewRequestSchema>;

export const previewSessionSchema = z.object({
  id: idSchema,
  projectId: idSchema,
  manifestVersion: z.number().int(),
  status: previewStatusSchema,
  previewUrl: z.string().nullable(),
  expiresAt: isoDateSchema.nullable(),
  createdAt: isoDateSchema,
});
export type PreviewSessionDto = z.infer<typeof previewSessionSchema>;

export const createDeploymentSchema = z.object({ manifestVersion: z.number().int().min(1) });
export type CreateDeploymentInput = z.infer<typeof createDeploymentSchema>;

export const rollbackSchema = z.object({
  /** Deployment đã SUCCEEDED làm đích rollback. Rollback tạo deployment MỚI trỏ tới artifact đó, không sửa manifest cũ. */
  deploymentId: idSchema,
});
export type RollbackInput = z.infer<typeof rollbackSchema>;

export const deploymentSchema = z.object({
  id: idSchema,
  projectId: idSchema,
  manifestVersion: z.number().int(),
  sourceCommitSha: z.string(),
  status: deploymentStatusSchema,
  artifactRef: z.string().nullable(),
  deploymentUrl: z.string().nullable(),
  createdAt: isoDateSchema,
  finishedAt: isoDateSchema.nullable(),
});
export type DeploymentDto = z.infer<typeof deploymentSchema>;
