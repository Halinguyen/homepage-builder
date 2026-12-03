/**
 * Boundary cho môi trường chạy preview (KIEN_TRUC 10). Implementation thật (Docker, rồi Kubernetes) là phase Preview MVP:
 * build/chạy trong container cô lập, non-root, giới hạn CPU/RAM/PID, network egress deny, không mount docker.sock.
 */
export interface PreviewRuntime {
  readonly driver: string;
  /** `buildEnv`: env cho bước build template (template-env.ts). Đọc lúc build: đổi gameId phải start phiên mới. */
  start(input: { sessionId: string; projectId: string; manifestVersion: number; sourceCommitSha: string; buildEnv: Record<string, string> }): Promise<{ runtimeId: string }>;
  stop(runtimeId: string): Promise<void>;
}

export const PREVIEW_RUNTIME = Symbol('PREVIEW_RUNTIME');

/**
 * Driver `noop` của base: KHÔNG chạy source nào cả. Chỉ cấp runtimeId giả để toàn bộ vòng đời
 * (queue -> trạng thái -> URL -> TTL -> cleanup) chạy và test được. Không dùng để phục vụ preview thật.
 */
export class NoopPreviewRuntime implements PreviewRuntime {
  readonly driver = 'noop';

  async start(input: { sessionId: string }): Promise<{ runtimeId: string }> {
    return { runtimeId: `noop-${input.sessionId}` };
  }

  async stop(): Promise<void> {
    // không có tài nguyên để dọn
  }
}
