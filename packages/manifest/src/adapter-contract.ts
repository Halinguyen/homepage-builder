import type { AdapterContext, TemplateAdapter } from './adapter.js';
import { validateManifest } from './validate.js';

export interface ContractCheck {
  name: string;
  ok: boolean;
  detail?: string;
}

/**
 * Contract test dùng chung: mọi adapter phải qua (KIEN_TRUC 18). Trả danh sách kết quả để
 * test runner nào cũng dùng được (adapter-contract.spec.ts, hoặc test của từng template).
 */
export async function runAdapterContract(
  adapter: TemplateAdapter,
  fixtures: { sourceDir: string; validManifest: unknown; ctx: AdapterContext },
): Promise<ContractCheck[]> {
  const checks: ContractCheck[] = [];
  const add = (name: string, ok: boolean, detail?: string) => checks.push({ name, ok, detail });

  add('có key và version', adapter.key.length > 0 && adapter.version.length > 0);
  add('capabilities có healthCheckPath', adapter.capabilities.healthCheckPath.startsWith('/'));
  add('buildCommand không rỗng', adapter.capabilities.buildCommand.length > 0);

  const v = validateManifest(fixtures.validManifest);
  if (!v.ok) {
    add('fixture manifest hợp lệ theo schema', false, JSON.stringify(v.problems));
    return checks;
  }
  add('fixture manifest hợp lệ theo schema', true);

  const analysis = await adapter.analyze(fixtures.sourceDir);
  add('analyze trả cấu trúc đúng', Array.isArray(analysis.assets) && Array.isArray(analysis.warnings));

  const validation = await adapter.validateManifest(v.manifest, fixtures.ctx);
  add('validateManifest chấp nhận manifest hợp lệ', validation.ok, validation.ok ? undefined : JSON.stringify(validation.problems));

  const bad = { ...v.manifest, assets: { 'khong.ton.tai': { objectKey: 'a/b.png', mimeType: 'image/png' as const } } };
  const rejected = await adapter.validateManifest(bad, fixtures.ctx);
  add('validateManifest từ chối slot lạ', !rejected.ok);

  return checks;
}
