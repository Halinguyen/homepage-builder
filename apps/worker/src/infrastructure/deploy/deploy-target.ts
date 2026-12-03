/** Boundary cho đích deploy (KIEN_TRUC 12). Build artifact và publish thật là phase Deployment MVP. */
export interface DeployTarget {
  readonly driver: string;
  /** Build production artifact từ commit + manifest version; trả tham chiếu và digest bất biến. */
  /** `buildEnv`: env cho bước build template (template-env.ts), được nhúng vào artifact (`NEXT_PUBLIC_*`, `GAMEHUBID`). */
  build(input: { projectId: string; manifestVersion: number; sourceCommitSha: string; buildEnv: Record<string, string> }): Promise<{ artifactRef: string }>;
  /** Đưa artifact lên đích; trả URL nếu có. */
  release(input: { projectId: string; artifactRef: string }): Promise<{ targetRef: string; url: string | null }>;
}

export const DEPLOY_TARGET = Symbol('DEPLOY_TARGET');

/** Driver `noop`: không build, không publish. Chỉ để chạy được state machine và test; `url` luôn null. */
export class NoopDeployTarget implements DeployTarget {
  readonly driver = 'noop';

  async build(input: { projectId: string; manifestVersion: number; sourceCommitSha: string }) {
    return { artifactRef: `noop:${input.projectId}:${input.manifestVersion}:${input.sourceCommitSha.slice(0, 12)}` };
  }

  async release(input: { artifactRef: string }) {
    return { targetRef: `noop:${input.artifactRef}`, url: null };
  }
}
