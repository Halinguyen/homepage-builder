import { Inject, Injectable } from '@nestjs/common';
import type { HubGameDto } from '@wp/contracts';
import { HUB_CMS_CLIENT, type HubCmsClient } from './hub-cms.client.js';
import { HUB_CLIENT, type HubCaller, type HubClient } from './hub.client.js';

/**
 * Danh sách game người dùng được tạo website (cho select ở form tạo project).
 * Nguồn quyền: `HubClient.listManageableGames` (Hub lỗi/chưa sẵn sàng -> 503 đi thẳng ra, không đoán).
 * Tên/logo bổ sung từ Hub CMS công khai (`HubCmsClient`, cache 60s); Hub CMS lỗi thì vẫn trả game với tên từ Hub.
 */
@Injectable()
export class HubService {
  constructor(
    @Inject(HUB_CLIENT) private readonly hub: HubClient,
    @Inject(HUB_CMS_CLIENT) private readonly cms: HubCmsClient,
  ) {}

  async listGames(caller: HubCaller): Promise<HubGameDto[]> {
    const games = await this.hub.listManageableGames(caller);
    return Promise.all(
      games.map(async (g): Promise<HubGameDto> => {
        const c = await this.cms.checkGame(g.gameId);
        if (c.ok === true) return { gameId: g.gameId, name: c.siteName || g.name, logoUrl: c.logoUrl ?? g.logoUrl ?? null, cms: 'ok' };
        return { gameId: g.gameId, name: g.name, logoUrl: g.logoUrl ?? null, cms: c.ok === false ? 'not_found' : 'unknown' };
      }),
    );
  }
}
