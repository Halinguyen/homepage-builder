import { Body, Controller, Delete, HttpCode, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import {
  Actions,
  ErrorCodes,
  mergeSlotGroupSchema,
  mergeSlotsInto,
  removeSlotFromGroup,
  SlotGroupError,
  slotGroupIdSchema,
  splitSlotGroup,
  type AssetMap,
  type MergeSlotGroupInput,
  type ProjectSlotGroups,
  type SlotGroupMutationResponse,
} from '@wp/contracts';
import { z } from 'zod';
import { AppError } from '../../common/errors.js';
import { zod } from '../../common/zod.pipe.js';
import { CurrentSession, RequirePermission } from '../auth/auth.decorators.js';
import type { Session } from '../auth/auth.types.js';
import { ManifestsService } from '../manifests/manifests.service.js';

const slotKeyParam = z.string().min(1).max(200).regex(/^[a-zA-Z0-9_.-]+$/);

/** Lỗi nghiệp vụ của nhóm -> mã HTTP: không có nhóm/slot 404, sai yêu cầu 400, slot đã thuộc nhóm khác 409. */
function guard<R>(fn: (groups: ProjectSlotGroups, map: AssetMap) => { groups: ProjectSlotGroups; result: R }) {
  return (groups: ProjectSlotGroups, map: AssetMap) => {
    try {
      return fn(groups, map);
    } catch (e) {
      if (!(e instanceof SlotGroupError)) throw e;
      if (e.reason === 'not_found') throw new AppError(ErrorCodes.NotFound, 404, e.message);
      if (e.reason === 'conflict') throw new AppError(ErrorCodes.Conflict, 409, e.message);
      throw new AppError(ErrorCodes.Validation, 400, e.message);
    }
  };
}

/**
 * Gộp / tách nhóm slot giống nhau của project (docs/api/README.md "Nhóm slot"). Mỗi thao tác tạo một version manifest mới
 * (`manifest.slotGroups`) và ghi audit. Quyền `project:update`.
 */
@Controller('api/v1/projects/:id/slot-groups')
export class SlotGroupsController {
  constructor(private readonly manifests: ManifestsService) {}

  @Post()
  @RequirePermission(Actions.ProjectUpdate)
  async merge(@Param('id', ParseUUIDPipe) id: string, @Body(zod(mergeSlotGroupSchema)) body: MergeSlotGroupInput, @CurrentSession() s: Session): Promise<SlotGroupMutationResponse> {
    const r = await this.manifests.saveSlotGroups(
      id,
      s.sub,
      guard((groups, map) => {
        const m = mergeSlotsInto(groups, map, body.slotKeys);
        return { groups: m.stored, result: m.id };
      }),
      { action: 'slot_group.merged', changes: { slotKeys: body.slotKeys, suggestionId: body.suggestionId ?? null } },
    );
    return { manifestVersion: r.version, groupId: r.result };
  }

  /** Tách nhóm: mọi thành viên thành slot riêng (ảnh đang dùng giữ nguyên). Nhóm trùng hệt không tự gộp lại. */
  @Delete(':groupId')
  @HttpCode(200)
  @RequirePermission(Actions.ProjectUpdate)
  async split(@Param('id', ParseUUIDPipe) id: string, @Param('groupId', zod(slotGroupIdSchema)) groupId: string, @CurrentSession() s: Session): Promise<SlotGroupMutationResponse> {
    const r = await this.manifests.saveSlotGroups(
      id,
      s.sub,
      guard((groups, map) => ({ groups: splitSlotGroup(groups, map, groupId), result: null })),
      { action: 'slot_group.split', changes: { groupId } },
    );
    return { manifestVersion: r.version, groupId: r.result };
  }

  /** Bỏ một slot khỏi nhóm; nhóm còn dưới 2 thành viên thì không còn. */
  @Delete(':groupId/slots/:slotKey')
  @HttpCode(200)
  @RequirePermission(Actions.ProjectUpdate)
  async removeMember(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('groupId', zod(slotGroupIdSchema)) groupId: string,
    @Param('slotKey', zod(slotKeyParam)) slotKey: string,
    @CurrentSession() s: Session,
  ): Promise<SlotGroupMutationResponse> {
    const r = await this.manifests.saveSlotGroups(
      id,
      s.sub,
      guard((groups, map) => {
        const m = removeSlotFromGroup(groups, map, groupId, slotKey);
        return { groups: m.stored, result: m.id };
      }),
      { action: 'slot_group.member_removed', changes: { groupId, slotKey } },
    );
    return { manifestVersion: r.version, groupId: r.result };
  }
}
