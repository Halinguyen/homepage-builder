import { Injectable } from '@nestjs/common';
import type { TemplateAdapter } from '@wp/manifest';
import { standardAdapters } from '@wp/standard-template-adapter';
import { exampleAdapter } from '@wp/template-example';

/**
 * Danh sách adapter có sẵn trong build này. Thêm template mới = thêm một package adapter rồi đăng ký ở đây;
 * core không sửa (KIEN_TRUC 2.3). Template trỏ tới adapterKey chưa đăng ký sẽ bị từ chối khi tạo.
 * Template `t0xx` theo STANDARD.md dùng adapter chung, mỗi template một định nghĩa (ADR 0004).
 */
const ADAPTERS: TemplateAdapter[] = [exampleAdapter, ...standardAdapters];

const duplicate = ADAPTERS.map((a) => a.key).find((k, i, all) => all.indexOf(k) !== i);
if (duplicate) throw new Error(`adapterKey trùng: ${duplicate}`);

@Injectable()
export class AdapterRegistry {
  private readonly byKey = new Map(ADAPTERS.map((a) => [a.key, a]));

  get(key: string): TemplateAdapter | undefined {
    return this.byKey.get(key);
  }

  keys(): string[] {
    return [...this.byKey.keys()];
  }
}
