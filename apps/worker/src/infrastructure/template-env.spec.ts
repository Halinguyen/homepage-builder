import { describe, expect, it } from 'vitest';
import { loadEnv } from '../config/env.js';
import { apiModeOf, templateBuildEnv } from './template-env.js';

const env = { SITE_HUB_API_URL: 'https://vplay.vn/website-api/', SITE_SDK_ENV: 'prod' as const };

describe('templateBuildEnv', () => {
  it('có gameId -> real + HUB_API_URL + GAMEHUBID + APP_URL', () => {
    const e = templateBuildEnv({ gameId: '35', appUrl: 'http://p-1.preview.localhost' }, env);
    expect(e).toEqual({
      NEXT_PUBLIC_API_MODE: 'real',
      NEXT_PUBLIC_SDK_ENV: 'prod',
      HUB_API_URL: 'https://vplay.vn/website-api',
      GAMEHUBID: '35',
      APP_URL: 'http://p-1.preview.localhost',
    });
    expect(apiModeOf(e)).toBe('real');
  });

  it('không có gameId -> mock, không đặt GAMEHUBID/HUB_API_URL', () => {
    const e = templateBuildEnv({ gameId: null, appUrl: 'http://x' }, env);
    expect(e).toEqual({ NEXT_PUBLIC_API_MODE: 'mock', NEXT_PUBLIC_SDK_ENV: 'prod' });
    expect(apiModeOf(e)).toBe('mock');
  });

  it('không có appUrl thì bỏ APP_URL; env worker có mặc định Hub CMS prod', () => {
    expect(templateBuildEnv({ gameId: '1044' }, { SITE_HUB_API_URL: 'https://dev.vplay.vn/website-api', SITE_SDK_ENV: 'dev' })).not.toHaveProperty('APP_URL');
    const w = loadEnv({ DATABASE_URL: 'postgresql://x@localhost/x' });
    expect(w).toMatchObject({ SITE_HUB_API_URL: 'https://vplay.vn/website-api', SITE_SDK_ENV: 'prod' });
  });
});
