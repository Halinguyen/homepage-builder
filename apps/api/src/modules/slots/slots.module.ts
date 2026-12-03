import { Module } from '@nestjs/common';
import { AssetsModule } from '../assets/assets.module.js';
import { SlotGroupsController } from './slot-groups.controller.js';
import { SlotsController } from './slots.controller.js';
import { SlotsService } from './slots.service.js';

/**
 * Góc nhìn "slot" cho editor: ghép kết quả nhận diện (projects.analysis), manifest hiện tại và asset đã upload;
 * gộp/tách nhóm slot giống nhau (`manifest.slotGroups`).
 */
@Module({ imports: [AssetsModule], controllers: [SlotsController, SlotGroupsController], providers: [SlotsService] })
export class SlotsModule {}
