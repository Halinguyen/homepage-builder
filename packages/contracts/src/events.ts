import { z } from 'zod';

export const PlatformEventTypes = [
  'job.updated',
  'project.clone.started',
  'project.clone.completed',
  'project.analysis.completed',
  'preview.build.started',
  'preview.ready',
  'preview.failed',
  'deployment.started',
  'deployment.completed',
  'deployment.failed',
  'asset.generation.completed',
  'asset.generation.failed',
] as const;
export type PlatformEventType = (typeof PlatformEventTypes)[number];

/** Envelope sự kiện realtime. Kênh chỉ để thông báo; REST mới là nguồn trạng thái chuẩn. */
export interface PlatformEvent<T = unknown> {
  eventId: string;
  eventType: PlatformEventType;
  occurredAt: string;
  projectId?: string;
  jobId?: string;
  correlationId: string;
  payload: T;
}

export const platformEventSchema = z.object({
  eventId: z.string(),
  eventType: z.enum(PlatformEventTypes),
  occurredAt: z.iso.datetime(),
  projectId: z.string().optional(),
  jobId: z.string().optional(),
  correlationId: z.string(),
  payload: z.unknown(),
});

/** Kênh Postgres NOTIFY/LISTEN để worker báo cho API đẩy xuống client (định danh SQL: chỉ chữ thường, số, `_`). */
export const EVENTS_CHANNEL = 'wp_events';
