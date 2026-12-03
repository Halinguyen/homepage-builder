"use client";

import {
  AI_GENERATION_MAX_COUNT,
  AI_PROMPT_HINTS,
  aiGenerationBlockReason,
  ErrorCodes,
  presetForSlot,
  type AiPreset,
  type GenerationCandidate,
  type GenerationDto,
  type SlotView,
} from "@wp/contracts";
import { History, Loader2, Sparkles, X } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { usePagePermission } from "@/components/auth/auth-guard";
import { Badge, Button, ErrorState, Label, Select, Textarea } from "@/components/ui/primitives";
import { useCreateGeneration, useGeneration, useSlotGenerations } from "@/features/generations/hooks";
import { useJob } from "@/features/jobs/hooks";
import { isApiError } from "@/lib/api";
import type { SlotAssetRef } from "@/lib/slot-assets";

const PRESETS: { value: AiPreset; label: string }[] = [
  { value: "auto", label: "Tự chọn theo slot" },
  { value: "background", label: "Ảnh nền" },
  { value: "character", label: "Nhân vật" },
  { value: "illustration", label: "Minh hoạ" },
  { value: "icon", label: "Icon" },
];

const STATUS_TEXT: Record<GenerationDto["status"], string> = {
  QUEUED: "Đang chờ",
  RUNNING: "Đang sinh",
  SUCCEEDED: "Xong",
  FAILED: "Lỗi",
};

/** Lý do người dùng hiểu được cho mã lỗi của generation. */
function failureText(g: GenerationDto): string {
  if (g.errorCode === ErrorCodes.ContentRejected) return "Provider từ chối nội dung prompt. Hãy diễn đạt lại.";
  if (g.errorCode === "PROVIDER_REJECTED") return `Provider từ chối yêu cầu: ${g.errorMessage ?? ""}`;
  return g.errorMessage ?? g.errorCode ?? "Sinh ảnh thất bại";
}

/**
 * Nút "Tạo bằng AI" trên thẻ slot (ai-image-generation.md mục 8). Chỉ hiện khi slot sinh được (không phải slot chữ/video, có kích thước)
 * và người dùng có quyền `project:generate`. Chọn ảnh = `onUse` (luồng manifest hiện có với expectedVersion, áp cả nhóm nếu có).
 */
export function AiGenerateButton({
  slot,
  disabled,
  onUse,
}: {
  slot: SlotView;
  disabled: boolean;
  onUse: (ref: SlotAssetRef) => Promise<boolean>;
}) {
  const { projectId } = useParams<{ projectId: string }>();
  const canGenerate = usePagePermission().generate === true;
  const [open, setOpen] = useState(false);
  if (!projectId || !canGenerate || aiGenerationBlockReason(slot)) return null;
  return (
    <>
      <Button
        variant="ghost"
        className="h-7 px-2"
        disabled={disabled}
        title="Tạo bằng AI"
        aria-label={`Tạo bằng AI cho ${slot.name}`}
        onClick={() => setOpen(true)}
      >
        <Sparkles className="size-3.5 text-amber-500" aria-hidden />
      </Button>
      {open && <AiGenerateDialog projectId={projectId} slot={slot} onUse={onUse} onClose={() => setOpen(false)} />}
    </>
  );
}

function AiGenerateDialog({
  projectId,
  slot,
  onUse,
  onClose,
}: {
  projectId: string;
  slot: SlotView;
  onUse: (ref: SlotAssetRef) => Promise<boolean>;
  onClose: () => void;
}) {
  const ids = { prompt: useId(), count: useId(), preset: useId(), title: useId() };
  const [prompt, setPrompt] = useState("");
  const [count, setCount] = useState(2);
  const [preset, setPreset] = useState<AiPreset>("auto");
  const [tab, setTab] = useState<"new" | "history">("new");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [using, setUsing] = useState<string | null>(null);
  const create = useCreateGeneration(projectId);
  const history = useSlotGenerations(projectId, slot.key);
  const active = useGeneration(projectId, activeId);
  const job = useJob(active.data && active.data.status !== "SUCCEEDED" && active.data.status !== "FAILED" ? active.data.jobId : null);
  const quota = create.data?.quota ?? history.data?.quota;
  const hint = AI_PROMPT_HINTS[preset === "auto" ? presetForSlot({ ...slot, section: slot.usedInSections[0] ?? null }) : preset];
  const group = slot.mergedGroup;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !using && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, using]);

  const submit = async () => {
    const r = await create.mutateAsync({ assetKey: slot.key, prompt: prompt.trim(), preset, count }).catch(() => null);
    if (r) setActiveId(r.generationId);
  };

  const use = async (c: GenerationCandidate) => {
    setUsing(c.assetId);
    try {
      if (await onUse({ objectKey: c.objectKey, mimeType: c.mimeType })) onClose();
    } finally {
      setUsing(null);
    }
  };

  const createError = create.error
    ? isApiError(create.error, ErrorCodes.QuotaExceeded)
      ? `Hết lượt sinh ảnh hôm nay. ${create.error.message}`
      : create.error.message
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => !using && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={ids.title}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2 border-b border-border p-4">
          <div className="min-w-0">
            <h2 id={ids.title} className="flex items-center gap-2 font-semibold">
              <Sparkles className="size-4 text-amber-500" aria-hidden /> Tạo bằng AI
            </h2>
            <p className="truncate text-xs text-muted-foreground">
              {group ? `${group.name} (áp cho cả ${group.size} slot)` : slot.name} · {slot.width}×{slot.height}
            </p>
          </div>
          <Button variant="ghost" className="h-8 px-2" aria-label="Đóng" disabled={!!using} onClick={onClose}>
            <X className="size-4" aria-hidden />
          </Button>
        </div>

        <div className="flex gap-1 border-b border-border px-4 pt-2 text-sm" role="tablist">
          {(
            [
              ["new", "Tạo mới"],
              ["history", "Lịch sử"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              className={`-mb-px border-b-2 px-3 py-1.5 ${tab === k ? "border-primary font-medium" : "border-transparent text-muted-foreground"}`}
              onClick={() => setTab(k)}
            >
              {k === "history" && <History className="mr-1 inline size-3.5" aria-hidden />}
              {label}
            </button>
          ))}
          {quota && (
            <span className="ml-auto self-center text-xs text-muted-foreground" title={`Làm mới lúc ${new Date(quota.resetAt).toLocaleString()}`}>
              Còn {quota.remaining} ảnh hôm nay
            </span>
          )}
        </div>

        <div className="overflow-y-auto p-4">
          {tab === "new" ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
                <div>
                  <p className="mb-1 text-xs text-muted-foreground">Ảnh hiện tại</p>
                  <div className="flex aspect-video items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
                    {(slot.current ?? slot.original) && (
                      <img src={(slot.current ?? slot.original)!.url} alt="" className="max-h-full max-w-full object-contain" />
                    )}
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor={ids.prompt}>Mô tả ảnh</Label>
                    <Textarea
                      id={ids.prompt}
                      rows={3}
                      maxLength={1000}
                      className="font-sans"
                      placeholder={hint}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-wrap items-end gap-3">
                    <div>
                      <Label htmlFor={ids.preset}>Kiểu ảnh</Label>
                      <Select id={ids.preset} value={preset} onChange={(e) => setPreset(e.target.value as AiPreset)}>
                        {PRESETS.map((p) => (
                          <option key={p.value} value={p.value}>
                            {p.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor={ids.count}>Số biến thể</Label>
                      <Select id={ids.count} value={count} onChange={(e) => setCount(Number(e.target.value))}>
                        {Array.from({ length: AI_GENERATION_MAX_COUNT }, (_, i) => i + 1).map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <Button
                      disabled={prompt.trim().length < 3 || create.isPending || (quota ? quota.remaining < count : false)}
                      onClick={() => void submit()}
                    >
                      {create.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Sparkles className="size-4" aria-hidden />}
                      Tạo
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Ảnh được cắt đúng {slot.width}×{slot.height} và định dạng của slot. Không vẽ chữ: slot có chữ giữ luồng upload.
                  </p>
                </div>
              </div>
              {createError && <ErrorState message={createError} />}
              {active.data && <GenerationResult g={active.data} progress={job.data?.progress} using={using} onUse={use} />}
            </div>
          ) : (
            <HistoryList
              items={history.data?.items ?? []}
              loading={history.isLoading}
              using={using}
              onUse={use}
              onReuse={(g) => {
                setPrompt(g.prompt);
                setCount(g.count);
                setPreset(g.preset);
                setTab("new");
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function GenerationResult({
  g,
  progress,
  using,
  onUse,
}: {
  g: GenerationDto;
  progress?: number;
  using: string | null;
  onUse: (c: GenerationCandidate) => void;
}) {
  if (g.status === "FAILED") return <ErrorState message={failureText(g)} />;
  if (g.status !== "SUCCEEDED") {
    return (
      <div className="flex items-center gap-2 rounded-md border border-border p-4 text-sm" role="status">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        {STATUS_TEXT[g.status]}… {progress ? `${progress}%` : ""} (thường 10–60 giây)
      </div>
    );
  }
  return (
    <div className="space-y-2">
      {g.warnings.map((w) => (
        <p key={w} className="text-xs text-amber-700 dark:text-amber-400">
          {w}
        </p>
      ))}
      <CandidateGrid candidates={g.candidates} using={using} onUse={onUse} />
    </div>
  );
}

function CandidateGrid({ candidates, using, onUse }: { candidates: GenerationCandidate[]; using: string | null; onUse: (c: GenerationCandidate) => void }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-3">
      {candidates.map((c, i) => (
        <li key={c.assetId} className="overflow-hidden rounded-md border border-border">
          <div className="flex aspect-video items-center justify-center bg-[repeating-conic-gradient(var(--color-muted)_0%_25%,transparent_0%_50%)] bg-[length:16px_16px]">
            <img src={c.url} alt={`Biến thể ${i + 1}`} className="max-h-full max-w-full object-contain" />
          </div>
          <div className="p-2">
            <Button className="h-7 w-full text-xs" disabled={!!using} onClick={() => onUse(c)}>
              {using === c.assetId && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
              Dùng ảnh này
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function HistoryList({
  items,
  loading,
  using,
  onUse,
  onReuse,
}: {
  items: GenerationDto[];
  loading: boolean;
  using: string | null;
  onUse: (c: GenerationCandidate) => void;
  onReuse: (g: GenerationDto) => void;
}) {
  if (loading) return <p className="text-sm text-muted-foreground">Đang tải…</p>;
  if (items.length === 0) return <p className="text-sm text-muted-foreground">Slot này chưa có lần sinh ảnh nào.</p>;
  return (
    <ul className="space-y-4">
      {items.map((g) => (
        <li key={g.id} className="space-y-2 rounded-md border border-border p-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge kind={g.status === "SUCCEEDED" ? "good" : g.status === "FAILED" ? "bad" : "info"}>{STATUS_TEXT[g.status]}</Badge>
            <span className="text-muted-foreground">{new Date(g.createdAt).toLocaleString()}</span>
            <span className="text-muted-foreground">
              {g.count} ảnh · {g.provider}
              {g.model ? ` / ${g.model}` : ""}
            </span>
            <Button variant="outline" className="ml-auto h-6 px-2 text-xs" onClick={() => onReuse(g)}>
              Dùng lại prompt
            </Button>
          </div>
          <p className="whitespace-pre-wrap text-sm">{g.prompt}</p>
          {g.status === "FAILED" && <p className="text-xs text-destructive">{failureText(g)}</p>}
          {g.candidates.length > 0 && <CandidateGrid candidates={g.candidates} using={using} onUse={onUse} />}
        </li>
      ))}
    </ul>
  );
}
