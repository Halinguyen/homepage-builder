import { CURRENT_SCHEMA_VERSION } from './schema.js';

export class UnsupportedSchemaVersionError extends Error {
  constructor(version: number) {
    super(`schemaVersion ${version} không được hỗ trợ (hiện hành: ${CURRENT_SCHEMA_VERSION})`);
    this.name = 'UnsupportedSchemaVersionError';
  }
}

/**
 * Hàm nâng cấp từ phiên bản N lên N+1. Khi tăng `CURRENT_SCHEMA_VERSION`, thêm bước ở đây
 * kèm test snapshot. Manifest đã lưu là snapshot bất biến: migration chỉ tạo bản mới, không sửa bản cũ.
 */
const steps: Record<number, (m: Record<string, unknown>) => Record<string, unknown>> = {
  // 1: (m) => ({ ...m, schemaVersion: 2, ... }),
};

export function migrateManifest(input: unknown, from: number): unknown {
  if (!Number.isInteger(from) || from < 1 || from > CURRENT_SCHEMA_VERSION) throw new UnsupportedSchemaVersionError(from);
  let current = input as Record<string, unknown>;
  for (let v = from; v < CURRENT_SCHEMA_VERSION; v++) {
    const step = steps[v];
    if (!step) throw new UnsupportedSchemaVersionError(v);
    current = step(current);
  }
  return current;
}
