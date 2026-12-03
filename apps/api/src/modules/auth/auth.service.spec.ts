import { describe, expect, it } from 'vitest';
import { toProfilePermissions } from './auth.service.js';

const verbsOf = (perms: ReturnType<typeof toProfilePermissions>, code: string) =>
  Object.keys(perms.find((p) => p.code === code)?.actions ?? {}).sort();

describe('toProfilePermissions', () => {
  it('gom action theo code, bỏ app:access', () => {
    const p = toProfilePermissions(['app:access', 'project:view', 'project:update', 'repository:view']);
    expect(p.map((x) => x.code).sort()).toEqual(['project', 'repository']);
    expect(verbsOf(p, 'project')).toEqual(['update', 'view']);
  });

  it('vai trò toàn quyền (`*`) mở ra mọi action trong catalog', () => {
    const p = toProfilePermissions(['*']);
    expect(verbsOf(p, 'project')).toEqual(['create', 'deploy', 'generate', 'preview', 'update', 'view']);
    expect(verbsOf(p, 'repository')).toEqual(['manage', 'view']);
  });

  it('`code:*` mở ra mọi verb của code đó', () => {
    const p = toProfilePermissions(['repository:*']);
    expect(p.map((x) => x.code)).toEqual(['repository']);
    expect(verbsOf(p, 'repository')).toEqual(['manage', 'view']);
  });

  it('không có quyền thì rỗng', () => {
    expect(toProfilePermissions([])).toEqual([]);
    expect(toProfilePermissions(['app:access'])).toEqual([]);
  });
});
