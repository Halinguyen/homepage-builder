import { Logger } from '@nestjs/common';
import { beforeAll, describe, expect, it } from 'vitest';
import { AppError } from '../../common/errors.js';
import { FakeHubCmsClient } from './hub-cms.client.js';
import { FakeHubClient, HttpHubClient } from './hub.client.js';
import { HubService } from './hub.service.js';

beforeAll(() => Logger.overrideLogger(false));

const CALLER = { sub: 'u1', email: 'u1@example.com' };

describe('HubService.listGames', () => {
  it('lấy danh sách từ Hub, bổ sung tên/logo từ Hub CMS; CMS không có/lỗi thì giữ tên từ Hub', async () => {
    const hub = new FakeHubClient([
      { gameId: '35', name: 'Game 35' },
      { gameId: '36', name: 'Game 36', logoUrl: 'https://hub.test/36.png' },
    ]);
    const cms = new FakeHubCmsClient();
    cms.games.set('35', { siteName: 'Phượng Hoàng Tru Tiên', logoUrl: 'https://cms.test/35.png' });
    const svc = new HubService(hub, cms);

    await expect(svc.listGames(CALLER)).resolves.toEqual([
      { gameId: '35', name: 'Phượng Hoàng Tru Tiên', logoUrl: 'https://cms.test/35.png', cms: 'ok' },
      { gameId: '36', name: 'Game 36', logoUrl: 'https://hub.test/36.png', cms: 'not_found' },
    ]);

    cms.down = true;
    await expect(svc.listGames(CALLER)).resolves.toEqual([
      { gameId: '35', name: 'Game 35', logoUrl: null, cms: 'unknown' },
      { gameId: '36', name: 'Game 36', logoUrl: 'https://hub.test/36.png', cms: 'unknown' },
    ]);
  });

  it('rỗng khi chưa được cấp game; Hub chưa sẵn sàng -> 503 đi thẳng ra', async () => {
    await expect(new HubService(new FakeHubClient([]), new FakeHubCmsClient()).listGames(CALLER)).resolves.toEqual([]);
    const err = await new HubService(new HttpHubClient({ baseUrl: 'https://hub.test', timeoutMs: 50, mode: 'http', fakeGames: [] }), new FakeHubCmsClient())
      .listGames(CALLER)
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).getStatus()).toBe(503);
  });
});
