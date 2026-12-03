import { Controller, Get, Inject, Param } from '@nestjs/common';
import { Actions, gameIdSchema, type GameIdCheckResult, type HubGamesResponse } from '@wp/contracts';
import { zod } from '../../common/zod.pipe.js';
import { CurrentSession, RequirePermission } from '../auth/auth.decorators.js';
import type { Session } from '../auth/auth.types.js';
import { HUB_CMS_CLIENT, type HubCmsClient } from './hub-cms.client.js';
import { HubService } from './hub.service.js';

/** Không thêm action IAM mới: dùng `project:create` / `project:view` có sẵn. */
@Controller('api/v1/hub')
export class HubController {
  constructor(
    private readonly hub: HubService,
    @Inject(HUB_CMS_CLIENT) private readonly cms: HubCmsClient,
  ) {}

  /**
   * Game mà người dùng hiện tại được phép tạo website (select ở form tạo project). Rỗng = chưa được cấp game nào.
   * Hub chưa sẵn sàng -> 503 (`details.upstream = "hub"`, bản HTTP hiện `reason: NOT_IMPLEMENTED`).
   */
  @Get('games')
  @RequirePermission(Actions.ProjectCreate)
  async games(@CurrentSession() s: Session): Promise<HubGamesResponse> {
    return { items: await this.hub.listGames({ sub: s.sub, email: s.email }) };
  }

  /**
   * Phụ: GameId có site trên Hub CMS công khai không (tên + logo). Luôn 200: `{ ok: true, siteName, logoUrl }` |
   * `{ ok: false }` | `{ ok: null, reason }` (Hub CMS không phản hồi). KHÔNG phải kiểm quyền. Sai định dạng -> 400.
   */
  @Get('games/:gameId/check')
  @RequirePermission(Actions.ProjectView)
  check(@Param('gameId', zod(gameIdSchema)) gameId: string): Promise<GameIdCheckResult> {
    return this.cms.checkGame(gameId);
  }
}
