import { JOB_TERMINAL, type JobDto, type JobStatus } from "@wp/contracts";

export const JOB_POLL_INTERVAL_MS = 1500;

export const isJobTerminal = (status: JobStatus | undefined): boolean => status !== undefined && JOB_TERMINAL.includes(status);

/** `refetchInterval` cho TanStack Query: dừng khi job ở trạng thái cuối. */
export const jobRefetchInterval = (job: JobDto | undefined): number | false =>
  isJobTerminal(job?.status) ? false : JOB_POLL_INTERVAL_MS;

export interface PollOptions {
  intervalMs?: number;
  signal?: AbortSignal;
  onUpdate?: (job: JobDto) => void;
  /** Tiêm sleep để test không phải chờ thật. */
  sleep?: (ms: number) => Promise<void>;
  /** Chặn vòng lặp vô hạn nếu server không bao giờ trả trạng thái cuối. */
  maxAttempts?: number;
}

const defaultSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Gọi `fetchJob` mỗi `intervalMs` tới khi job ở trạng thái cuối, trả job cuối cùng. */
export async function pollJob(fetchJob: () => Promise<JobDto>, opts: PollOptions = {}): Promise<JobDto> {
  const { intervalMs = JOB_POLL_INTERVAL_MS, signal, onUpdate, sleep = defaultSleep, maxAttempts = 1200 } = opts;
  for (let i = 0; i < maxAttempts; i++) {
    if (signal?.aborted) throw new DOMException("Đã huỷ", "AbortError");
    const job = await fetchJob();
    onUpdate?.(job);
    if (isJobTerminal(job.status)) return job;
    await sleep(intervalMs);
  }
  throw new Error("Hết thời gian chờ job");
}
