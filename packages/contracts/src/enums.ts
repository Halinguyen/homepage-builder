import { z } from 'zod';

export const JobType = {
  Clone: 'clone',
  Analyze: 'analyze',
  Preview: 'preview',
  Deploy: 'deploy',
  Cleanup: 'cleanup',
  /** Sinh ảnh AI cho một slot (docs/architecture/ai-image-generation.md). */
  Generate: 'generate',
} as const;
export const jobTypeSchema = z.enum(['clone', 'analyze', 'preview', 'deploy', 'cleanup', 'generate']);
export type JobType = z.infer<typeof jobTypeSchema>;

/** QUEUED -> RUNNING -> SUCCEEDED | RETRYING -> FAILED; QUEUED -> CANCELED (KIEN_TRUC 11.4). */
export const jobStatusSchema = z.enum(['QUEUED', 'RUNNING', 'RETRYING', 'SUCCEEDED', 'FAILED', 'CANCELED']);
export type JobStatus = z.infer<typeof jobStatusSchema>;

export const JOB_TERMINAL: readonly JobStatus[] = ['SUCCEEDED', 'FAILED', 'CANCELED'];

const JOB_TRANSITIONS: Record<JobStatus, readonly JobStatus[]> = {
  QUEUED: ['RUNNING', 'CANCELED'],
  RUNNING: ['SUCCEEDED', 'RETRYING', 'FAILED'],
  RETRYING: ['RUNNING', 'FAILED', 'CANCELED'],
  SUCCEEDED: [],
  FAILED: [],
  CANCELED: [],
};

export function canTransitionJob(from: JobStatus, to: JobStatus): boolean {
  return JOB_TRANSITIONS[from].includes(to);
}

/** Trạng thái domain của project, tách khỏi trạng thái job. */
export const projectStatusSchema = z.enum(['DRAFT', 'CLONING', 'ANALYZING', 'READY', 'FAILED', 'ARCHIVED']);
export type ProjectStatus = z.infer<typeof projectStatusSchema>;

export const previewStatusSchema = z.enum(['QUEUED', 'BUILDING', 'READY', 'FAILED', 'STOPPED', 'EXPIRED']);
export type PreviewStatus = z.infer<typeof previewStatusSchema>;

export const deploymentStatusSchema = z.enum(['QUEUED', 'BUILDING', 'DEPLOYING', 'SUCCEEDED', 'FAILED', 'ROLLED_BACK']);
export type DeploymentStatus = z.infer<typeof deploymentStatusSchema>;

export const templateStatusSchema = z.enum(['ACTIVE', 'DISABLED']);
export type TemplateStatus = z.infer<typeof templateStatusSchema>;

export const gitProviderSchema = z.enum(['github', 'gitlab', 'generic']);
export type GitProvider = z.infer<typeof gitProviderSchema>;
