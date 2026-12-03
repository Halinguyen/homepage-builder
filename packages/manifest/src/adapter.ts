import type { ManifestProblem } from './validate.js';
import type { ProjectManifest } from './schema.js';

/** Khả năng template khai báo trong `template.config` (KIEN_TRUC 8.1). */
export interface TemplateCapabilities {
  framework: string;
  /** Build/start command đã allowlist; không nhận lệnh tuỳ ý từ manifest. */
  buildCommand: string[];
  startCommand: string[];
  requiredEnv: string[];
  assetSlots: Record<string, { acceptedMime: string[]; description?: string }>;
  contentKeys: string[];
  themeTokens: string[];
  metadataTargets: string[];
  supportsCustomCss: boolean;
  supportsLocales: boolean;
  healthCheckPath: string;
}

export interface TemplateAnalysis {
  framework: string | null;
  packageManager: 'pnpm' | 'npm' | 'yarn' | 'bun' | null;
  assets: { path: string; sizeBytes: number }[];
  warnings: string[];
}

/** Ngữ cảnh tối thiểu, có kiểu, truyền cho adapter. Adapter KHÔNG được truy cập database. */
export interface AdapterContext {
  projectId: string;
  /** Hàm đọc asset đã resolve từ object storage vào workspace; adapter không tự gọi storage. */
  readAsset(objectKey: string): Promise<Uint8Array>;
  log(message: string): void;
}

export interface ApplyResult {
  filesChanged: string[];
  warnings: string[];
}

export type AdapterValidation = { ok: true } | { ok: false; problems: ManifestProblem[] };

/** Hợp đồng ổn định giữa core engine và phần đặc thù từng source (KIEN_TRUC 7.3). */
export interface TemplateAdapter {
  key: string;
  version: string;
  capabilities: TemplateCapabilities;
  analyze(sourceDir: string): Promise<TemplateAnalysis>;
  validateManifest(manifest: ProjectManifest, ctx: AdapterContext): Promise<AdapterValidation>;
  apply(sourceDir: string, manifest: ProjectManifest, ctx: AdapterContext): Promise<ApplyResult>;
}

/**
 * Kiểm tra manifest chỉ dùng slot/key mà adapter khai báo (không hardcode cấu trúc template vào core).
 * Dùng chung cho mọi adapter làm bước đầu của `validateManifest`.
 */
export function validateAgainstCapabilities(manifest: ProjectManifest, caps: TemplateCapabilities): ManifestProblem[] {
  const problems: ManifestProblem[] = [];
  for (const [key, asset] of Object.entries(manifest.assets)) {
    const slot = caps.assetSlots[key];
    if (!slot) problems.push({ path: `assets.${key}`, message: 'Slot không được template hỗ trợ' });
    else if (!slot.acceptedMime.includes(asset.mimeType)) problems.push({ path: `assets.${key}.mimeType`, message: `Slot chỉ nhận ${slot.acceptedMime.join(', ')}` });
  }
  for (const key of Object.keys(manifest.content)) {
    if (!caps.contentKeys.includes(key)) problems.push({ path: `content.${key}`, message: 'Khoá nội dung không được template hỗ trợ' });
  }
  for (const token of Object.keys(manifest.theme.colors)) {
    if (!caps.themeTokens.includes(token)) problems.push({ path: `theme.colors.${token}`, message: 'Theme token không được template hỗ trợ' });
  }
  if (manifest.styles.customCss && !caps.supportsCustomCss) {
    problems.push({ path: 'styles.customCss', message: 'Template không hỗ trợ custom CSS' });
  }
  for (const page of Object.keys(manifest.metadata)) {
    if (!caps.metadataTargets.includes(page)) problems.push({ path: `metadata.${page}`, message: 'Trang metadata không được template hỗ trợ' });
  }
  return problems;
}
