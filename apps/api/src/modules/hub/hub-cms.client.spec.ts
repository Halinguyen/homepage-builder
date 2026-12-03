import { Logger } from '@nestjs/common';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { classifyHubConfig, FakeHubCmsClient, HttpHubCmsClient } from './hub-cms.client.js';
import { hubCmsConfig } from './hub.config.js';

// Cảnh báo "Hub CMS không kiểm được" được ghi log có chủ đích; tắt để output test gọn.
beforeAll(() => Logger.overrideLogger(false));

const cfg = { baseUrl: 'https://cms.test/website-api', timeoutMs: 50 };
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const envelope = (data: unknown) => ({ success: true, messages: '', statusCode: 200, data });

function clientWith(impl: (url: string, init: RequestInit) => Promise<Response>, now?: () => number) {
  const fetchFn = vi.fn((input: string | URL | Request, init?: RequestInit) => impl(String(input), init ?? {}));
  return { client: new HttpHubCmsClient(cfg, fetchFn as unknown as typeof fetch, now), fetchFn };
}

describe('HttpHubCmsClient.checkGame', () => {
  it('game có thật: gửi đúng URL/header không token, trả tên + logo', async () => {
    const { client, fetchFn } = clientWith(async () => json(200, envelope({ site_name: 'Phượng Hoàng Tru Tiên', site_logo_url: 'https://static.test/35/logo.png' })));
    await expect(client.checkGame('35')).resolves.toEqual({ ok: true, gameId: '35', siteName: 'Phượng Hoàng Tru Tiên', logoUrl: 'https://static.test/35/logo.png' });
    const [url, init] = fetchFn.mock.calls[0]!;
    expect(String(url)).toBe('https://cms.test/website-api/api/frontend/config?game_id=35&language_name=vi');
    expect(init?.headers).toEqual({ Accept: 'application/json', 'X-Core-Api-Version': 'v1' });
    expect(init?.headers).not.toHaveProperty('Authorization');
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('Hub trả 200 trang mặc định "Vplay" (id lạ) -> ok:false', async () => {
    const { client } = clientWith(async () => json(200, envelope({ site_name: 'Vplay', site_logo_url: '' })));
    await expect(client.checkGame('9999999')).resolves.toEqual({ ok: false, gameId: '9999999', reason: 'GAME_NOT_FOUND' });
  });

  it('timeout, lỗi mạng, 5xx, mã lạ, body sai, success:false -> ok:null (không ném)', async () => {
    const cases: Array<[string, (url: string, init: RequestInit) => Promise<Response>]> = [
      ['TIMEOUT', (_u, init) => new Promise<Response>((_r, reject) => init.signal?.addEventListener('abort', () => reject(init.signal?.reason)))],
      ['NETWORK', async () => { throw new TypeError('fetch failed'); }],
      ['UPSTREAM_5XX', async () => json(502, {})],
      ['UPSTREAM_UNEXPECTED', async () => json(404, {})],
      ['MALFORMED_RESPONSE', async () => new Response('<html>', { status: 200 })],
      ['MALFORMED_RESPONSE', async () => json(200, { success: false, statusCode: 422, messages: 'The given data was invalid.' })],
    ];
    for (const [reason, impl] of cases) {
      const { client } = clientWith(impl);
      await expect(client.checkGame('35'), reason).resolves.toEqual({ ok: null, gameId: '35', reason });
    }
  });

  it('cache kết quả chắc chắn trong 60s, không cache ok:null', async () => {
    let t = 0;
    const { client, fetchFn } = clientWith(async () => json(200, envelope({ site_name: 'A', site_logo_url: '' })), () => t);
    await client.checkGame('35');
    await client.checkGame('35');
    expect(fetchFn).toHaveBeenCalledTimes(1);
    t = HttpHubCmsClient.CACHE_TTL_MS + 1;
    await client.checkGame('35');
    expect(fetchFn).toHaveBeenCalledTimes(2);

    const down = clientWith(async () => json(500, {}));
    await down.client.checkGame('35');
    await down.client.checkGame('35');
    expect(down.fetchFn).toHaveBeenCalledTimes(2);
  });
});

describe('classifyHubConfig', () => {
  it('logo có mà tên trống vẫn hợp lệ; tên khác "Vplay" không logo vẫn hợp lệ; logo không phải http(s) bị bỏ', () => {
    expect(classifyHubConfig('1', { data: { site_name: '', site_logo_url: 'https://x.test/l.png' } })).toMatchObject({ ok: true, siteName: '' });
    expect(classifyHubConfig('1', { data: { site_name: 'Game', site_logo_url: '' } })).toEqual({ ok: true, gameId: '1', siteName: 'Game', logoUrl: null });
    expect(classifyHubConfig('1', { data: { site_name: 'Game', site_logo_url: 'javascript:alert(1)' } })).toMatchObject({ ok: true, logoUrl: null });
    expect(classifyHubConfig('1', { data: { site_name: '', site_logo_url: '' } })).toMatchObject({ ok: false });
    expect(classifyHubConfig('1', { data: [] })).toBeUndefined();
    expect(classifyHubConfig('1', null)).toBeUndefined();
  });
});

describe('hubCmsConfig', () => {
  it('mặc định Hub CMS prod, timeout 10s, bỏ / cuối', () => {
    expect(hubCmsConfig({})).toEqual({ baseUrl: 'https://vplay.vn/website-api', timeoutMs: 10_000 });
    expect(hubCmsConfig({ VPLAY_HUB_CMS_URL: 'https://dev.vplay.vn/website-api/', VPLAY_HUB_CMS_TIMEOUT_MS: '3000' })).toEqual({ baseUrl: 'https://dev.vplay.vn/website-api', timeoutMs: 3000 });
  });
});

describe('FakeHubCmsClient', () => {
  it('id đã khai báo -> true, id lạ -> false, down -> null', async () => {
    const cms = new FakeHubCmsClient();
    cms.games.set('35', { siteName: 'PHTT', logoUrl: null });
    await expect(cms.checkGame('35')).resolves.toMatchObject({ ok: true, siteName: 'PHTT' });
    await expect(cms.checkGame('36')).resolves.toMatchObject({ ok: false });
    cms.down = true;
    await expect(cms.checkGame('35')).resolves.toMatchObject({ ok: null });
  });
});
