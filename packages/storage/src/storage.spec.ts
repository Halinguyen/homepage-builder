import { describe, expect, it } from 'vitest';
import { withRootFolder } from './s3-object-storage.js';
import { MemoryObjectStorage } from './memory-object-storage.js';

describe('MemoryObjectStorage', () => {
  it('put -> head/readHead -> delete; presign mang key và hạn', async () => {
    const s = new MemoryObjectStorage();
    const body = Uint8Array.from([1, 2, 3, 4]);
    expect(await s.head('a/b.png')).toBeNull();
    await s.put({ key: 'a/b.png', body, contentType: 'image/png' });
    expect(await s.head('a/b.png')).toEqual({ sizeBytes: 4, contentType: 'image/png' });
    expect(await s.readHead('a/b.png', 2)).toEqual(Uint8Array.from([1, 2]));
    expect(await s.presignGet({ key: 'a/b.png', expiresInSeconds: 60 })).toContain('a/b.png');
    await s.delete('a/b.png');
    expect(await s.head('a/b.png')).toBeNull();
  });
});

describe('withRootFolder', () => {
  it('thêm tiền tố, chuẩn hoá dấu / và giữ nguyên khi không có thư mục gốc', () => {
    expect(withRootFolder('homepage-builder', 'projects/a.png')).toBe('homepage-builder/projects/a.png');
    expect(withRootFolder('/homepage-builder/', '/x.png')).toBe('homepage-builder/x.png');
    expect(withRootFolder('', 'x.png')).toBe('x.png');
    expect(withRootFolder(undefined, 'x.png')).toBe('x.png');
  });
});
