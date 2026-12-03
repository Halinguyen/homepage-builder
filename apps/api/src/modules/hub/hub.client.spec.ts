import { Logger } from '@nestjs/common';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../common/errors.js';
import { hubConfig, parseFakeGames } from './hub.config.js';
import { createHubClient, FakeHubClient, HttpHubClient, parseHubProfile } from './hub.client.js';

// Lỗi 503 được ghi log có chủ đích; tắt để output test gọn.
beforeAll(() => Logger.overrideLogger(false));

const TOKEN = 'test-hub-token';
const cfg = { baseUrl: 'https://hub.test/hub-api', timeoutMs: 50, mode: 'http' as const, fakeGames: [] };

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function clientWith(impl: (url: string, init: RequestInit) => Promise<Response>) {
  const fetchFn = vi.fn((input: string | URL | Request, init?: RequestInit) => impl(String(input), init ?? {}));
  return { client: new HttpHubClient(cfg, fetchFn as unknown as typeof fetch), fetchFn };
}

async function caught(p: Promise<unknown>): Promise<AppError> {
  const err = await p.then(
    () => undefined,
    (e: unknown) => e,
  );
  expect(err).toBeInstanceOf(AppError);
  return err as AppError;
}

describe('HttpHubClient.getProfile', () => {
  it('200: gửi đúng header, parse hồ sơ, id số thành chuỗi', async () => {
    const { client, fetchFn } = clientWith(async () => json(200, { id: 123, username: 'user@example.com', name: 'User' }));
    await expect(client.getProfile(TOKEN, { language: 'vi' })).resolves.toEqual({ id: '123', username: 'user@example.com', name: 'User' });

    const [url, init] = fetchFn.mock.calls[0]!;
    expect(String(url)).toBe('https://hub.test/hub-api/auth/profile');
    expect(init?.method).toBe('GET');
    expect(init?.headers).toEqual({ Accept: 'application/json', Authorization: `Bearer ${TOKEN}`, 'Accept-Language': 'vi' });
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it('200: không có Accept-Language nếu không truyền; nhận phong bì { success, data }', async () => {
    const { client, fetchFn } = clientWith(async () => json(200, { success: true, data: { id: 'abc', username: 'u' } }));
    await expect(client.getProfile(TOKEN)).resolves.toEqual({ id: 'abc', username: 'u' });
    expect(fetchFn.mock.calls[0]![1]?.headers).not.toHaveProperty('Accept-Language');
  });

  it('401 → 401 UNAUTHENTICATED (cần đăng nhập Hub lại)', async () => {
    const { client } = clientWith(async () => json(401, { message: 'Unauthenticated' }));
    const err = await caught(client.getProfile(TOKEN));
    expect(err.getStatus()).toBe(401);
    expect(err.code).toBe('UNAUTHENTICATED');
    expect(err.details).toEqual({ upstream: 'hub' });
  });

  it('403 → 403 FORBIDDEN', async () => {
    const { client } = clientWith(async () => json(403, {}));
    const err = await caught(client.getProfile(TOKEN));
    expect(err.getStatus()).toBe(403);
    expect(err.code).toBe('FORBIDDEN');
  });

  it('500 → 503 UNAVAILABLE (fail-closed)', async () => {
    const { client } = clientWith(async () => json(500, {}));
    const err = await caught(client.getProfile(TOKEN));
    expect(err.getStatus()).toBe(503);
    expect(err.code).toBe('UNAVAILABLE');
    expect(err.details).toEqual({ upstream: 'hub', reason: 'UPSTREAM_5XX' });
  });

  it('mã lạ (404, 429) → 503', async () => {
    for (const status of [404, 429]) {
      const { client } = clientWith(async () => json(status, {}));
      expect((await caught(client.getProfile(TOKEN))).details).toEqual({ upstream: 'hub', reason: 'UPSTREAM_UNEXPECTED' });
    }
  });

  it('timeout → 503 TIMEOUT', async () => {
    const { client } = clientWith(
      (_url, init) =>
        new Promise<Response>((_resolve, reject) => {
          init.signal?.addEventListener('abort', () => reject(init.signal?.reason));
        }),
    );
    const err = await caught(client.getProfile(TOKEN));
    expect(err.getStatus()).toBe(503);
    expect(err.details).toEqual({ upstream: 'hub', reason: 'TIMEOUT' });
  });

  it('lỗi mạng → 503 NETWORK', async () => {
    const { client } = clientWith(async () => {
      throw new TypeError('fetch failed');
    });
    expect((await caught(client.getProfile(TOKEN))).details).toEqual({ upstream: 'hub', reason: 'NETWORK' });
  });

  it('body sai dạng hoặc không phải JSON → 503 MALFORMED_RESPONSE', async () => {
    for (const res of [json(200, { id: 1 }), json(200, { username: 'u' }), json(200, []), new Response('<html>', { status: 200 })]) {
      const { client } = clientWith(async () => res);
      expect((await caught(client.getProfile(TOKEN))).details).toEqual({ upstream: 'hub', reason: 'MALFORMED_RESPONSE' });
    }
  });

  it('token rỗng → 401, không gọi Hub', async () => {
    const { client, fetchFn } = clientWith(async () => json(200, {}));
    expect((await caught(client.getProfile(''))).getStatus()).toBe(401);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('thông điệp lỗi không chứa token', async () => {
    const { client } = clientWith(async () => json(500, {}));
    const err = await caught(client.getProfile(TOKEN));
    expect(JSON.stringify(err.getResponse())).not.toContain(TOKEN);
  });
});

const CALLER = { sub: '0193aaaa-0000-7000-8000-000000000001', email: 'user@example.com' };

describe('HttpHubClient.listManageableGames / canManageGame', () => {
  it('chưa có endpoint Hub → luôn 503 NOT_IMPLEMENTED, không gọi mạng', async () => {
    const { client, fetchFn } = clientWith(async () => json(200, {}));
    for (const p of [client.listManageableGames(CALLER), client.canManageGame(CALLER, '35')]) {
      const err = await caught(p);
      expect(err.getStatus()).toBe(503);
      expect(err.details).toEqual({ upstream: 'hub', reason: 'NOT_IMPLEMENTED' });
    }
    expect(fetchFn).not.toHaveBeenCalled();
  });
});

describe('parseHubProfile', () => {
  it('bỏ name rỗng/null', () => {
    expect(parseHubProfile({ id: 1, username: 'u', name: null })).toEqual({ id: '1', username: 'u' });
    expect(parseHubProfile({ id: 1, username: 'u', name: '' })).toEqual({ id: '1', username: 'u' });
  });
});

describe('hubConfig', () => {
  it('mặc định, bỏ / cuối, mode và danh sách game giả', () => {
    expect(hubConfig({})).toEqual({ baseUrl: 'https://hub.vplay.vn/hub-api', timeoutMs: 5000, mode: 'http', fakeGames: [] });
    expect(hubConfig({ VPLAY_HUB_API_URL: 'https://x.test/api/', VPLAY_HUB_TIMEOUT_MS: '1500' })).toMatchObject({ baseUrl: 'https://x.test/api', timeoutMs: 1500 });
    expect(hubConfig({ VPLAY_HUB_TIMEOUT_MS: 'abc' }).timeoutMs).toBe(5000);
    expect(hubConfig({ VPLAY_HUB_MODE: 'fake', VPLAY_HUB_FAKE_GAMES: '35, 36:Game Ba Sáu ,abc,0,35,12345678' })).toMatchObject({
      mode: 'fake',
      fakeGames: [{ gameId: '35' }, { gameId: '36', name: 'Game Ba Sáu' }],
    });
    expect(parseFakeGames(undefined)).toEqual([]);
  });
});

describe('createHubClient', () => {
  it('http mặc định; fake theo env; fake ở production thì ném', () => {
    expect(createHubClient(hubConfig({}), 'development')).toBeInstanceOf(HttpHubClient);
    const fake = createHubClient(hubConfig({ VPLAY_HUB_MODE: 'fake', VPLAY_HUB_FAKE_GAMES: '35' }), 'test');
    expect(fake).toBeInstanceOf(FakeHubClient);
    expect((fake as FakeHubClient).games).toEqual([{ gameId: '35', name: 'Game 35' }]);
    expect(() => createHubClient(hubConfig({ VPLAY_HUB_MODE: 'fake' }), 'production')).toThrow(/production/);
  });
});

describe('FakeHubClient', () => {
  it('hồ sơ, danh sách game (chung và theo sub), token sai và Hub sập', async () => {
    const hub = new FakeHubClient([{ gameId: '35', name: 'PHTT' }]);
    hub.profiles.set('t1', { id: '1', username: 'a@example.com' });
    hub.gamesBySub.set('khac', []);

    await expect(hub.getProfile('t1')).resolves.toEqual({ id: '1', username: 'a@example.com' });
    await expect(hub.listManageableGames(CALLER)).resolves.toEqual([{ gameId: '35', name: 'PHTT' }]);
    await expect(hub.canManageGame(CALLER, '35')).resolves.toBe(true);
    await expect(hub.canManageGame(CALLER, '36')).resolves.toBe(false);
    await expect(hub.canManageGame({ sub: 'khac' }, '35')).resolves.toBe(false);
    expect((await caught(hub.getProfile('bad'))).getStatus()).toBe(401);

    hub.down = true;
    expect((await caught(hub.canManageGame(CALLER, '35'))).getStatus()).toBe(503);
    expect((await caught(hub.listManageableGames(CALLER))).getStatus()).toBe(503);
  });
});
