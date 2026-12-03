import { Global, Module } from '@nestjs/common';
import { HttpHubCmsClient, HUB_CMS_CLIENT } from './hub-cms.client.js';
import { createHubClient, HUB_CLIENT } from './hub.client.js';
import { HubController } from './hub.controller.js';
import { HubService } from './hub.service.js';

/**
 * VPlay Hub: `HUB_CLIENT` (danh sách game người dùng được quản lý, `hub.vplay.vn/hub-api`; `VPLAY_HUB_MODE=http|fake`)
 * và `HUB_CMS_CLIENT` (tên/logo game qua Hub CMS công khai). docs/architecture/hub-integration.md.
 * Test: `VPLAY_HUB_MODE=fake` + `VPLAY_HUB_FAKE_GAMES`, hoặc overrideProvider bằng `FakeHubClient` / `FakeHubCmsClient`.
 */
@Global()
@Module({
  controllers: [HubController],
  providers: [
    { provide: HUB_CLIENT, useFactory: () => createHubClient() },
    { provide: HUB_CMS_CLIENT, useFactory: () => new HttpHubCmsClient() },
    HubService,
  ],
  exports: [HUB_CLIENT, HUB_CMS_CLIENT, HubService],
})
export class HubModule {}
