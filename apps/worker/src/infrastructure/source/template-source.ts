import { stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export interface ResolvedSource {
  dir: string;
  /** Cảnh báo ghi vào báo cáo analyze (vd: source không đúng commit đã pin). */
  warnings: string[];
}

/**
 * Boundary: tìm thư mục source của template tại commit đã pin, để analyzer đọc (chỉ đọc, không chạy script).
 * Implementation thật (Phase 7): clone commit vào workspace cô lập rồi trả đường dẫn workspace.
 */
export interface TemplateSource {
  resolve(input: { adapterKey: string; sourceCommitSha: string }): Promise<ResolvedSource | null>;
}

export const TEMPLATE_SOURCE = Symbol('TEMPLATE_SOURCE');

const ADAPTER_KEY = /^[a-z][a-z0-9-]{1,60}$/;

/** Dev: source nằm sẵn ở `<root>/<adapterKey>` (thư mục `templates/` của repo). Không kiểm được commit. */
export class LocalDirTemplateSource implements TemplateSource {
  constructor(private readonly root: string) {}

  async resolve(input: { adapterKey: string; sourceCommitSha: string }): Promise<ResolvedSource | null> {
    if (!ADAPTER_KEY.test(input.adapterKey)) return null; // chặn path traversal qua adapterKey
    const dir = join(resolve(this.root), input.adapterKey);
    const ok = await stat(join(dir, 'package.json')).then((s) => s.isFile(), () => false);
    if (!ok) return null;
    return {
      dir,
      warnings: [`Source đọc từ thư mục local (TEMPLATE_SOURCE_ROOT), không phải commit ${input.sourceCommitSha.slice(0, 12)} đã pin. Chỉ dùng cho dev tới khi có clone thật (Phase 7).`],
    };
  }
}

/** Không có source: analyze ghi `source_unavailable`. */
export class NoTemplateSource implements TemplateSource {
  async resolve(): Promise<null> {
    return null;
  }
}
