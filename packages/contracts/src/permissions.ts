/**
 * Action đã khai báo trong catalog của VLIVE IAM (apps/api/iam/catalog.json).
 * Frontend dùng để ẩn/hiện giao diện; API luôn hỏi lại IAM.
 */
export const Actions = {
  RepositoryView: 'repository:view',
  RepositoryManage: 'repository:manage',
  ProjectView: 'project:view',
  ProjectCreate: 'project:create',
  ProjectUpdate: 'project:update',
  ProjectPreview: 'project:preview',
  ProjectDeploy: 'project:deploy',
  /** Sinh ảnh bằng AI (tốn tiền provider). Tách khỏi `project:update` để có thể cho sửa mà không cho tiêu tiền. */
  ProjectGenerate: 'project:generate',
} as const;
export type Action = (typeof Actions)[keyof typeof Actions];

export const ALL_ACTIONS: readonly Action[] = Object.values(Actions);

/** `project:update` -> { code: 'project', verb: 'update' }. */
export function splitAction(action: string): { code: string; verb: string } {
  const [code = '', verb = ''] = action.split(':');
  return { code, verb };
}
