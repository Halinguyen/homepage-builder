import { templateCapabilitiesSchema } from '@wp/contracts';
import { exampleAdapter } from '@wp/template-example';
import { describe, expect, it } from 'vitest';
import { toCapabilitiesDto } from './templates.service.js';

describe('toCapabilitiesDto', () => {
  const id = '0193aaaa-0000-7000-8000-000000000001';

  it('trả đúng phần editor cần và khớp contract', () => {
    const dto = toCapabilitiesDto(id, exampleAdapter);
    expect(templateCapabilitiesSchema.parse(dto)).toEqual(dto);
    expect(dto).toMatchObject({
      templateId: id,
      adapterKey: exampleAdapter.key,
      themeTokens: exampleAdapter.capabilities.themeTokens,
      contentKeys: exampleAdapter.capabilities.contentKeys,
    });
    expect(Object.keys(dto.assetSlots)).toEqual(Object.keys(exampleAdapter.capabilities.assetSlots));
  });

  it('không lộ chi tiết execution plane', () => {
    const dto = toCapabilitiesDto(id, exampleAdapter) as Record<string, unknown>;
    for (const k of ['buildCommand', 'startCommand', 'requiredEnv', 'healthCheckPath', 'framework']) expect(dto).not.toHaveProperty(k);
  });

  it('trả bản sao, sửa DTO không đổi adapter', () => {
    const dto = toCapabilitiesDto(id, exampleAdapter);
    dto.themeTokens.push('x');
    expect(exampleAdapter.capabilities.themeTokens).not.toContain('x');
  });
});
