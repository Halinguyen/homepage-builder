import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { NonRetryableJobError } from '@wp/contracts';

const execFileAsync = promisify(execFile);

/** Boundary đổi được implementation (Git CLI, API của GitHub/GitLab, bản giả trong test). */
export interface GitProvider {
  /** Resolve branch/tag/SHA thành commit SHA bất biến. Không clone, không chạy code của repository. */
  resolveRef(input: { remoteUrl: string; ref: string; credentialRef?: string | null }): Promise<string>;
}

export const GIT_PROVIDER = Symbol('GIT_PROVIDER');

const SHA = /^[0-9a-f]{40}$|^[0-9a-f]{64}$/;

/**
 * Git CLI. Chỉ chạy `git ls-remote` (đọc ref qua mạng): không clone, không hook, không script nào của repo được thực thi.
 * Token (nếu có) đọc từ biến môi trường theo `credentialRef = "env:TÊN_BIẾN"`, truyền qua header, không vào log.
 */
export class GitCliProvider implements GitProvider {
  constructor(private readonly timeoutMs: number) {}

  async resolveRef({ remoteUrl, ref, credentialRef }: { remoteUrl: string; ref: string; credentialRef?: string | null }): Promise<string> {
    if (/^[0-9a-f]{40}$/i.test(ref)) return ref.toLowerCase(); // đã là SHA đầy đủ
    if (!remoteUrl.startsWith('https://')) throw new NonRetryableJobError('GIT_URL_INVALID', 'Chỉ hỗ trợ remote https://');
    if (ref.startsWith('-') || /\s/.test(ref) || Array.from(ref).some((ch) => ch.charCodeAt(0) <= 0x1f)) throw new NonRetryableJobError('GIT_REF_INVALID', 'Ref không hợp lệ');

    const args: string[] = [];
    const token = this.token(credentialRef);
    if (token) args.push('-c', `http.extraHeader=Authorization: Bearer ${token}`);
    args.push('ls-remote', '--exit-code', remoteUrl, ref, `refs/heads/${ref}`, `refs/tags/${ref}^{}`, `refs/tags/${ref}`);

    try {
      const { stdout } = await execFileAsync('git', args, {
        timeout: this.timeoutMs,
        env: { PATH: process.env.PATH ?? '', GIT_TERMINAL_PROMPT: '0', GIT_ASKPASS: 'echo', HOME: process.env.HOME ?? process.env.USERPROFILE ?? '' },
        maxBuffer: 1024 * 1024,
      });
      // Ưu tiên tag đã peel (^{}), rồi branch, rồi tag nhẹ.
      const lines = stdout.trim().split('\n').map((l) => l.split('\t') as [string, string]);
      const pick = lines.find(([, n]) => n.endsWith('^{}')) ?? lines.find(([, n]) => n === `refs/heads/${ref}`) ?? lines[0];
      const sha = pick?.[0];
      if (!sha || !SHA.test(sha)) throw new Error('không đọc được SHA');
      return sha;
    } catch (err) {
      const e = err as { code?: unknown; killed?: boolean };
      if (e.code === 2) throw new NonRetryableJobError('GIT_REF_NOT_FOUND', `Không tìm thấy ref "${ref}" trong repository`);
      if (e.killed) throw new Error('git ls-remote quá thời gian');
      // Lỗi mạng/xác thực: có thể tạm thời, cho retry. Không đưa stderr đầy đủ vào thông điệp (có thể chứa URL kèm credential).
      throw new Error('git ls-remote thất bại');
    }
  }

  private token(credentialRef?: string | null): string | undefined {
    if (!credentialRef) return undefined;
    const m = /^env:([A-Z][A-Z0-9_]*)$/.exec(credentialRef);
    if (!m) throw new NonRetryableJobError('CREDENTIAL_REF_INVALID', 'credentialRef phải dạng env:TÊN_BIẾN');
    const value = process.env[m[1]!];
    if (!value) throw new NonRetryableJobError('CREDENTIAL_MISSING', 'Không có secret cho credentialRef');
    return value;
  }
}
