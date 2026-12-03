import { Controller, MessageEvent, Query, Sse } from '@nestjs/common';
import { Actions } from '@wp/contracts';
import { Observable, map } from 'rxjs';
import { EventsService } from '../../infrastructure/events/events.service.js';
import { RequirePermission } from '../auth/auth.decorators.js';

@Controller('api/v1/events')
export class EventsController {
  constructor(private readonly events: EventsService) {}

  /**
   * SSE: job/preview/deployment events. Chỉ là kênh thông báo; trạng thái chuẩn lấy từ REST (/jobs/:id).
   * Dùng `new EventSource(url, { withCredentials: true })`. Lọc theo `projectId` nếu có.
   */
  @Sse()
  @RequirePermission(Actions.ProjectView)
  async stream(@Query('projectId') projectId?: string): Promise<Observable<MessageEvent>> {
    const source = await this.events.stream(projectId && /^[0-9a-f-]{36}$/.test(projectId) ? projectId : undefined);
    return source.pipe(map((e) => ({ id: e.eventId, type: e.eventType, data: e })));
  }
}
