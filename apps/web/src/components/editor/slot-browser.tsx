"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  isFallbackSlot,
  type ProjectSlotsResponse,
  type SlotKind,
  type SlotView,
} from "@wp/contracts";
import {
  Combine,
  GripVertical,
  ImageOff,
  Layers,
  Loader2,
  RotateCcw,
  Sparkles,
  Ungroup,
  Upload,
} from "lucide-react";
import {
  createContext,
  useContext,
  useRef,
  useState,
  type DragEvent,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { AiGenerateButton } from "@/components/editor/ai-generate-dialog";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/ui/primitives";
import {
  useSlotActions,
  useSlotGroupActions,
} from "@/features/slots/actions";
import { useProjectSlots } from "@/features/slots/hooks";
import { cn } from "@/lib/cn";
import { allSlots } from "@/lib/live-edit";
import {
  acceptedMimeOf,
  rejectRefReason,
  type SlotAssetRef,
  type SlotDragData,
} from "@/lib/slot-assets";

const SECTION_LABELS: Record<string, string> = {
  hero: "Hero",
  announcement: "Thông báo",
  news: "Tin tức",
  characters: "Nhân vật",
  features: "Tính năng",
  ranking: "Xếp hạng",
  gallery: "Thư viện ảnh",
  "news-banner": "Banner trang tin",
  "news-list": "Danh sách tin",
  "news-detail": "Chi tiết tin",
  "ranking-banner": "Banner xếp hạng",
};

const PAGE_LABELS: Record<string, string> = {
  home: "Trang chủ",
  "news-list": "Danh sách tin",
  "news-detail": "Chi tiết tin",
  ranking: "Xếp hạng",
};

const KINDS: { kind: SlotKind; label: string }[] = [
  { kind: "image", label: "Ảnh" },
  { kind: "icon", label: "Icon" },
  { kind: "video", label: "Video" },
];

const NOT_READY_TEXT: Record<string, string> = {
  source_unavailable:
    "Worker chưa có source của template để phân tích (clone thật thuộc Phase 7; môi trường dev cần đặt TEMPLATE_SOURCE_ROOT cho worker rồi clone lại).",
  not_implemented:
    "Project được phân tích bằng bản cũ chưa nhận diện asset. Hãy clone lại để chạy nhận diện.",
};

const LAYOUT_TAB = "__layout";

/** Thao tác thay ảnh dùng chung cho mọi thẻ slot (tránh truyền props qua nhiều tầng). */
interface SlotEditApi {
  canEdit: boolean;
  busy: Record<string, string>;
  dragging: SlotDragData | null;
  /** true nếu đã upload và lưu manifest thành công. */
  replaceWithFile: (slot: SlotView, file: File) => Promise<boolean>;
  assign: (slot: SlotView, ref: SlotAssetRef | null) => Promise<boolean>;
}
const SlotEditContext = createContext<SlotEditApi>({
  canEdit: false,
  busy: {},
  dragging: null,
  replaceWithFile: async () => false,
  assign: async () => false,
});

/** Thao tác thay ảnh của phạm vi `SlotEditScope` gần nhất. */
export const useSlotEdit = () => useContext(SlotEditContext);

/**
 * Phạm vi thay ảnh dùng chung cho `SlotBrowser` và màn sửa trực tiếp: thao tác upload/lưu manifest,
 * kéo ảnh đã thay giữa các thẻ (dnd-kit) và ảnh kéo nổi.
 */
export function SlotEditScope({
  projectId,
  canEdit,
  children,
}: {
  projectId: string;
  canEdit: boolean;
  children: ReactNode;
}) {
  const [dragging, setDragging] = useState<SlotDragData | null>(null);
  const actions = useSlotActions(projectId);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  const onDragStart = (e: DragStartEvent) =>
    setDragging((e.active.data.current as SlotDragData | undefined) ?? null);
  const onDragEnd = (e: DragEndEvent) => {
    setDragging(null);
    const drag = e.active.data.current as SlotDragData | undefined;
    const target = e.over?.data.current?.slot as SlotView | undefined;
    if (!drag || !target) return;
    const reason = rejectRefReason(target, drag);
    if (reason) {
      if (reason !== "Cùng slot") toast.error(`${target.name}: ${reason}`);
      return;
    }
    void actions.assign(target, drag.ref);
  };

  return (
    <SlotEditContext.Provider
      value={{
        canEdit,
        busy: actions.busy,
        dragging,
        replaceWithFile: actions.replaceWithFile,
        assign: actions.assign,
      }}
    >
      <DndContext
        sensors={sensors}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragCancel={() => setDragging(null)}
      >
        {children}
        <DragOverlay dropAnimation={null}>
          {dragging && (
            <div className="flex size-24 items-center justify-center overflow-hidden rounded-md border-2 border-primary bg-card shadow-lg">
              <img
                src={dragging.url}
                alt=""
                className="max-h-full max-w-full object-contain"
              />
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </SlotEditContext.Provider>
  );
}

/**
 * Duyệt và thay slot asset đã nhận diện theo trang -> section -> nhóm (dữ liệu: GET /api/v1/projects/:id/slots).
 * Thay ảnh: thả file từ máy vào thẻ, bấm "Thay ảnh", hoặc kéo ảnh đã thay (tay nắm) sang slot khác để dùng lại.
 */
export function SlotBrowser({
  projectId,
  canEdit = false,
}: {
  projectId: string;
  canEdit?: boolean;
}) {
  return (
    <SlotEditScope projectId={projectId} canEdit={canEdit}>
      <SlotBrowserBody projectId={projectId} canEdit={canEdit} />
    </SlotEditScope>
  );
}

function SlotBrowserBody({
  projectId,
  canEdit,
}: {
  projectId: string;
  canEdit: boolean;
}) {
  const [page, setPage] = useState<string>("home");
  const [kinds, setKinds] = useState<SlotKind[]>([]);
  // Lấy toàn bộ một lần, lọc trang ở client (tab chuyển ngay, không gọi lại API); lọc loại gửi lên API.
  const q = useProjectSlots(projectId, { kinds });

  if (q.isLoading) return <Skeleton className="h-64" />;
  if (q.isError)
    return (
      <ErrorState message={q.error.message} onRetry={() => void q.refetch()} />
    );
  const data = q.data!;

  if (data.notReady) {
    const analyzing =
      data.projectStatus === "CLONING" || data.projectStatus === "ANALYZING";
    return (
      <EmptyState
        title={
          analyzing
            ? "Đang phân tích template…"
            : "Chưa có kết quả nhận diện asset"
        }
        hint={
          analyzing
            ? "Trang tự cập nhật khi xong."
            : (NOT_READY_TEXT[data.analysisStatus ?? ""] ??
              "Hãy clone project để chạy phân tích.")
        }
      />
    );
  }

  const pages = data.pages;
  const activePage =
    page === LAYOUT_TAB || pages.some((p) => p.page === page)
      ? page
      : (pages[0]?.page ?? LAYOUT_TAB);
  const current = pages.find((p) => p.page === activePage);
  const layoutCount =
    data.layout.reduce((n, b) => n + b.slots.length, 0) +
    data.shared.length +
    data.effects.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Asset theo section</h2>
          <p className="text-xs text-muted-foreground">
            {data.counts.total} slot · {data.counts.overridden} đã thay · commit{" "}
            {data.sourceCommitSha.slice(0, 8)} · manifest v
            {data.manifestVersion}
          </p>
          {canEdit && (
            <p className="mt-1 text-xs text-muted-foreground">
              Kéo file từ máy thả vào thẻ để thay ảnh. Kéo tay nắm{" "}
              <GripVertical className="inline size-3" aria-hidden /> của ảnh đã
              thay sang slot khác để dùng lại.
            </p>
          )}
        </div>
        <div className="flex gap-1" role="group" aria-label="Lọc theo loại">
          {KINDS.map(({ kind, label }) => {
            const on = kinds.includes(kind);
            return (
              <Button
                key={kind}
                variant={on ? "primary" : "outline"}
                aria-pressed={on}
                onClick={() =>
                  setKinds(
                    on ? kinds.filter((k) => k !== kind) : [...kinds, kind],
                  )
                }
              >
                {label}
              </Button>
            );
          })}
        </div>
      </div>

      <SlotGroupsPanel projectId={projectId} data={data} canEdit={canEdit} />

      <div
        className="flex flex-wrap gap-1 border-b border-border"
        role="tablist"
      >
        {[
          ...pages.map((p) => ({
            key: p.page,
            label: PAGE_LABELS[p.page] ?? p.page,
            n: p.sections.reduce(
              (n, s) => n + s.groups.reduce((m, g) => m + g.slots.length, 0),
              0,
            ),
          })),
          { key: LAYOUT_TAB, label: "Khung & dùng chung", n: layoutCount },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={t.key === activePage}
            onClick={() => setPage(t.key)}
            className={cn(
              "-mb-px border-b-2 px-3 py-2 text-sm",
              t.key === activePage
                ? "border-primary font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}{" "}
            <span className="text-xs text-muted-foreground">({t.n})</span>
          </button>
        ))}
      </div>

      {current?.sections.map((s) => (
        <SlotSection
          key={s.name}
          title={SECTION_LABELS[s.name] ?? s.name}
          subtitle={`#${s.order} · data-section="${s.name}"`}
          colors={s.colors}
        >
          {s.groups.map((g) => (
            <div key={g.group ?? "_"} className="space-y-2">
              {g.group && (
                <p className="text-xs font-medium text-muted-foreground">
                  {g.group}
                </p>
              )}
              <SlotGrid slots={g.slots} />
            </div>
          ))}
        </SlotSection>
      ))}

      {activePage === LAYOUT_TAB && (
        <>
          {data.layout.map((b) => (
            <SlotSection
              key={b.block}
              title={b.block}
              subtitle={`data-block="${b.block}"`}
            >
              <SlotGrid slots={b.slots} />
            </SlotSection>
          ))}
          {data.shared.length > 0 && (
            <SlotSection
              title="Dùng chung nhiều section"
              subtitle="Thay ở đây là thay ở mọi nơi dùng"
            >
              <SlotGrid slots={data.shared} />
            </SlotSection>
          )}
          {data.effects.length > 0 && (
            <SlotSection title="Hiệu ứng" subtitle="Ảnh dùng cho hiệu ứng động">
              <SlotGrid slots={data.effects} />
            </SlotSection>
          )}
        </>
      )}

      {data.theme.tokens.length > 0 && (
        <Card className="space-y-2">
          <p className="text-sm font-medium">Màu chủ đề</p>
          <div className="flex flex-wrap gap-3">
            {data.theme.tokens.map((t) => (
              <span key={t.token} className="flex items-center gap-2 text-xs">
                <Swatch color={t.current} />
                <code>{t.token}</code>
                {t.current !== t.default && (
                  <span className="text-muted-foreground">
                    (gốc {t.default})
                  </span>
                )}
              </span>
            ))}
          </div>
        </Card>
      )}

      {data.warnings.length > 0 && (
        <details className="text-xs text-muted-foreground">
          <summary className="cursor-pointer">
            {data.warnings.length} cảnh báo khi phân tích
          </summary>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {data.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function SlotSection({
  title,
  subtitle,
  colors = [],
  children,
}: {
  title: string;
  subtitle: string;
  colors?: string[];
  children: ReactNode;
}) {
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-medium">{title}</h3>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
        {colors.length > 0 && (
          <div className="flex gap-1" aria-label="Màu dùng trong section">
            {colors.slice(0, 8).map((c) => (
              <Swatch key={c} color={c} />
            ))}
          </div>
        )}
      </div>
      {children}
    </Card>
  );
}

function SlotGrid({ slots }: { slots: SlotView[] }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3">
      {slots.map((s) => (
        <SlotCard key={s.key} slot={s} />
      ))}
    </ul>
  );
}

const hasFiles = (e: DragEvent) =>
  Array.from(e.dataTransfer.types).includes("Files");

export function SlotCard({
  slot,
  as: Tag = "li",
  title,
}: {
  slot: SlotView;
  as?: "li" | "div";
  /** Tên hiển thị thay cho tên slot (thẻ nhóm: "tên (×N)"). */
  title?: string;
}) {
  const { canEdit, busy, dragging, replaceWithFile, assign } =
    useContext(SlotEditContext);
  const fileInput = useRef<HTMLInputElement>(null);
  const [fileOver, setFileOver] = useState(false);
  const status = busy[slot.key];
  const editable = canEdit && !status;
  const group = slot.mergedGroup;
  const shownName = title ?? slot.name;
  const accepted = acceptedMimeOf(slot);

  // Đích thả cho ảnh kéo từ slot khác (dnd-kit).
  const drop = useDroppable({
    id: `slot:${slot.key}`,
    data: { slot },
    disabled: !editable,
  });
  const refReason = dragging ? rejectRefReason(slot, dragging) : null;
  const refAccepted = drop.isOver && dragging && !refReason;
  const refRejected =
    drop.isOver && dragging && refReason && refReason !== "Cùng slot";

  const shown = slot.current ?? slot.original;

  // Đích thả cho file từ máy (HTML5 drag & drop gốc; dnd-kit không nhận file của hệ điều hành).
  const fileHandlers = editable
    ? {
        onDragEnter: (e: DragEvent) => {
          if (!hasFiles(e)) return;
          e.preventDefault();
          setFileOver(true);
        },
        onDragOver: (e: DragEvent) => {
          if (!hasFiles(e)) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
        },
        onDragLeave: (e: DragEvent) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null))
            setFileOver(false);
        },
        onDrop: (e: DragEvent) => {
          if (!hasFiles(e)) return;
          e.preventDefault();
          setFileOver(false);
          const files = Array.from(e.dataTransfer.files);
          if (files.length > 1) toast.info("Chỉ dùng file đầu tiên");
          if (files[0]) void replaceWithFile(slot, files[0]);
        },
      }
    : {};

  return (
    <Tag
      ref={drop.setNodeRef}
      {...fileHandlers}
      className={cn(
        "relative overflow-hidden rounded-md border border-border transition",
        (fileOver || refAccepted) && "border-primary ring-2 ring-primary/40",
        refRejected && "border-destructive ring-2 ring-destructive/40",
      )}
      title={`${shownName}\n${slot.key}${group ? `\nThuộc nhóm ${group.name}: thay ảnh là thay cho cả ${group.size} slot` : ""}`}
      data-slot-key={slot.key}
    >
      <div className="relative flex aspect-video items-center justify-center bg-[repeating-conic-gradient(var(--color-muted)_0%_25%,transparent_0%_50%)] bg-[length:16px_16px]">
        {!shown ? (
          <ImageOff
            className="size-6 text-muted-foreground"
            aria-label="Chưa có ảnh xem trước"
          />
        ) : slot.kind === "video" ? (
          <video
            src={shown.url}
            muted
            preload="metadata"
            className="max-h-full max-w-full"
          />
        ) : (
          // presigned URL ngoài, không qua next/image
          <img
            src={shown.url}
            alt={slot.name}
            loading="lazy"
            className="max-h-full max-w-full object-contain"
          />
        )}
        {canEdit && slot.current && slot.kind !== "video" && (
          <DragHandle slot={slot} disabled={!editable} />
        )}
        {(fileOver || refAccepted || refRejected) && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-background/70 p-2 text-center text-xs font-medium">
            {fileOver
              ? group
                ? `Thả để thay cả nhóm (${group.size})`
                : "Thả để thay ảnh"
              : refAccepted
                ? group
                  ? `Thả để dùng cho cả nhóm (${group.size})`
                  : "Thả để dùng ảnh này"
                : refRejected
                  ? refReason
                  : null}
          </div>
        )}
        {status && (
          <div
            className="absolute inset-0 flex items-center justify-center gap-2 bg-background/80 text-xs"
            role="status"
          >
            <Loader2 className="size-4 animate-spin" aria-hidden />
            {status}
          </div>
        )}
      </div>
      <div className="space-y-1 p-2">
        <p className="truncate text-xs font-medium">{shownName}</p>
        <p className="truncate font-mono text-[10px] text-muted-foreground">
          {slot.key}
        </p>
        <div className="flex flex-wrap gap-1">
          {slot.current && <Badge kind="good">Đã thay</Badge>}
          {group && !title && (
            <span title={`${group.name}: thay ảnh một slot là thay cho cả nhóm`}>
              <Badge kind="info">Nhóm ×{group.size}</Badge>
            </span>
          )}
          {slot.variant !== "all" && <Badge kind="info">{slot.variant}</Badge>}
          {slot.kind !== "image" && <Badge>{slot.kind}</Badge>}
          {isFallbackSlot(slot) ? (
            <span title="Ảnh hiện khi API (Hub CMS, xếp hạng) trống hoặc lỗi">
              <Badge kind="warn">Ảnh dự phòng</Badge>
            </span>
          ) : (
            slot.role && <Badge>{slot.role}</Badge>
          )}
          {slot.aiGeneratable && (
            <span
              title="Có thể sinh bằng AI"
              className="inline-flex items-center"
            >
              <Sparkles className="size-3.5 text-amber-500" aria-label="AI" />
            </span>
          )}
        </div>
        <p className="text-[11px] text-muted-foreground">
          {slot.width && slot.height ? `${slot.width}×${slot.height}` : "—"} ·{" "}
          {accepted.map((m) => m.split("/")[1]).join(", ")}
        </p>
        {canEdit && (
          <div className="flex gap-1 pt-1">
            <Button
              variant="outline"
              className="h-7 flex-1 whitespace-nowrap px-2 text-xs"
              disabled={!editable}
              onClick={() => fileInput.current?.click()}
            >
              <Upload className="size-3.5" aria-hidden />
              {group ? "Thay cả nhóm" : "Thay ảnh"}
            </Button>
            {slot.current && (
              <Button
                variant="ghost"
                className="h-7 px-2"
                disabled={!editable}
                title={group ? "Cả nhóm về ảnh gốc của template" : "Về ảnh gốc của template"}
                aria-label={`Về ảnh gốc cho ${shownName}`}
                onClick={() => void assign(slot, null)}
              >
                <RotateCcw className="size-3.5" aria-hidden />
              </Button>
            )}
            <AiGenerateButton slot={slot} disabled={!editable} onUse={(ref) => assign(slot, ref)} />
            <input
              ref={fileInput}
              type="file"
              hidden
              accept={accepted.join(",")}
              aria-label={`Chọn file cho ${shownName}`}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void replaceWithFile(slot, f);
              }}
            />
          </div>
        )}
      </div>
    </Tag>
  );
}

/** Tay nắm kéo ảnh đã thay của slot này sang slot khác (dnd-kit; bàn phím: Space để nhấc/thả, mũi tên để di chuyển). */
function DragHandle({ slot, disabled }: { slot: SlotView; disabled: boolean }) {
  const cur = slot.current!;
  const data: SlotDragData = {
    fromKey: slot.key,
    ref: { objectKey: cur.objectKey, mimeType: cur.mimeType },
    url: cur.url,
  };
  const drag = useDraggable({ id: `drag:${slot.key}`, data, disabled });
  return (
    <button
      ref={drag.setNodeRef}
      type="button"
      {...drag.listeners}
      {...drag.attributes}
      aria-label={`Kéo ảnh của ${slot.name} sang slot khác`}
      title="Kéo sang slot khác để dùng lại ảnh này"
      className={cn(
        "absolute left-1 top-1 cursor-grab touch-none rounded bg-background/80 p-0.5 shadow active:cursor-grabbing",
        drag.isDragging && "opacity-40",
      )}
    >
      <GripVertical className="size-4" aria-hidden />
    </button>
  );
}

function Swatch({ color }: { color: string }) {
  return (
    <span
      className="inline-block size-4 rounded border border-border"
      style={{ backgroundColor: color }}
      title={color}
    />
  );
}

const DISMISSED_KEY = (projectId: string) =>
  `wp:slot-suggestions-dismissed:${projectId}`;

/** Gợi ý đã "Bỏ qua": chỉ nhớ phía client (localStorage; lỗi/không có thì nhớ trong phiên). */
function useDismissedSuggestions(projectId: string) {
  const [dismissed, setDismissed] = useState<string[]>(() => {
    try {
      const raw = globalThis.localStorage?.getItem(DISMISSED_KEY(projectId));
      const v: unknown = raw ? JSON.parse(raw) : [];
      return Array.isArray(v)
        ? v.filter((x): x is string => typeof x === "string")
        : [];
    } catch {
      return [];
    }
  });
  const dismiss = (id: string) =>
    setDismissed((d) => {
      const next = [...new Set([...d, id])];
      try {
        globalThis.localStorage?.setItem(
          DISMISSED_KEY(projectId),
          JSON.stringify(next),
        );
      } catch {
        // bỏ qua: chỉ nhớ trong phiên
      }
      return next;
    });
  return { dismissed, dismiss };
}

const sizeOf = (s: SlotView | undefined) =>
  s?.width && s.height ? `${s.width}×${s.height}` : "—";

/**
 * Nhóm asset giống nhau: gợi ý gộp (cùng nội dung ảnh nhưng khác file, chênh ≤ 50px; detector 0.7.0) và nhóm đã gộp (người dùng gộp, hoặc trùng hệt nội dung).
 * Thay ảnh ở thẻ nhóm = thay cho mọi thành viên. Thành viên vẫn hiện ở section của mình, kèm badge "Nhóm ×N".
 */
function SlotGroupsPanel({
  projectId,
  data,
  canEdit,
}: {
  projectId: string;
  data: ProjectSlotsResponse;
  canEdit: boolean;
}) {
  const groupActions = useSlotGroupActions(projectId);
  const { dismissed, dismiss } = useDismissedSuggestions(projectId);
  const byKey = new Map(allSlots(data).map((s) => [s.key, s]));
  const suggestions = data.suggestedGroups.filter(
    (g) => !dismissed.includes(g.id),
  );
  // Bộ lọc loại có thể ẩn thành viên: chỉ hiện nhóm còn ít nhất một thành viên trong dữ liệu đang xem.
  const merged = data.mergedGroups.filter((g) =>
    g.slotKeys.some((k) => byKey.has(k)),
  );
  if (suggestions.length === 0 && merged.length === 0) return null;

  return (
    <Card className="space-y-3">
      <div>
        <h3 className="flex items-center gap-2 font-medium">
          <Layers className="size-4" aria-hidden /> Asset giống nhau
        </h3>
        <p className="text-xs text-muted-foreground">
          Gộp các asset có cùng nội dung ảnh (kể cả bản PC và MB), cùng loại,
          cùng vai trò, kích thước chênh không quá 50px: thay ảnh một lần là
          áp cho cả nhóm.
        </p>
      </div>

      {suggestions.length > 0 && (
        <ul className="space-y-2">
          {suggestions.map((g) => (
            <li
              key={g.id}
              className="rounded-md border border-dashed border-amber-500/60 bg-amber-500/5 p-2 text-sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="min-w-0 flex-1">
                  Có <b>{g.slotKeys.length}</b> asset giống nhau, gộp?{" "}
                  <span className="text-xs text-muted-foreground">
                    {g.name} · chênh tối đa {g.maxDelta.w}×{g.maxDelta.h}px
                  </span>
                </span>
                {canEdit && (
                  <Button
                    className="h-7 px-2 text-xs"
                    disabled={groupActions.pending === g.id}
                    onClick={() =>
                      void groupActions.merge(g.id, g.slotKeys, g.name, g.id)
                    }
                  >
                    <Combine className="size-3.5" aria-hidden /> Gộp
                  </Button>
                )}
                <Button
                  variant="ghost"
                  className="h-7 px-2 text-xs"
                  onClick={() => dismiss(g.id)}
                >
                  Bỏ qua
                </Button>
              </div>
              <details className="mt-1">
                <summary className="cursor-pointer text-xs text-muted-foreground">
                  Xem {g.slotKeys.length} asset
                </summary>
                <MemberList keys={g.slotKeys} byKey={byKey} />
              </details>
            </li>
          ))}
        </ul>
      )}

      {merged.length > 0 && (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-3">
          {merged.map((g) => {
            const first = g.slotKeys
              .map((k) => byKey.get(k))
              .find((s): s is SlotView => !!s)!;
            const busy = groupActions.pending === g.id;
            return (
              <li key={g.id} className="space-y-1">
                <SlotCard slot={first} as="div" title={g.name} />
                <div className="flex flex-wrap items-center gap-1">
                  <Badge kind={g.source === "identical" ? "neutral" : "info"}>
                    {g.source === "identical" ? "Trùng hệt" : "Đã gộp"}
                  </Badge>
                  {!g.sameImage && (
                    <span title="Các thành viên đang dùng ảnh khác nhau; lần thay ảnh tiếp theo sẽ áp cho cả nhóm">
                      <Badge kind="warn">Ảnh đang khác nhau</Badge>
                    </span>
                  )}
                  {canEdit && (
                    <Button
                      variant="ghost"
                      className="ml-auto h-7 px-2 text-xs"
                      disabled={busy}
                      onClick={() => void groupActions.split(g.id, g.name)}
                    >
                      <Ungroup className="size-3.5" aria-hidden /> Tách nhóm
                    </Button>
                  )}
                </div>
                <details>
                  <summary className="cursor-pointer text-xs text-muted-foreground">
                    Xem {g.size} thành viên
                    {g.maxDelta &&
                      ` · chênh tối đa ${g.maxDelta.w}×${g.maxDelta.h}px`}
                  </summary>
                  <MemberList
                    keys={g.slotKeys}
                    byKey={byKey}
                    onRemove={
                      canEdit && !busy
                        ? (s) => void groupActions.removeMember(g.id, s)
                        : undefined
                    }
                  />
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function MemberList({
  keys,
  byKey,
  onRemove,
}: {
  keys: string[];
  byKey: Map<string, SlotView>;
  onRemove?: (slot: SlotView) => void;
}) {
  return (
    <ul className="mt-1 space-y-0.5">
      {keys.map((k) => {
        const s = byKey.get(k);
        const shown = s?.current ?? s?.original;
        return (
          <li key={k} className="flex items-center gap-2 text-xs">
            <span className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded bg-muted">
              {shown && s?.kind !== "video" ? (
                <img
                  src={shown.url}
                  alt=""
                  loading="lazy"
                  className="max-h-full max-w-full object-contain"
                />
              ) : null}
            </span>
            <span className="min-w-0 flex-1 truncate" title={k}>
              {s?.name ?? `${k} (đang ẩn bởi bộ lọc)`}
            </span>
            <span className="shrink-0 text-muted-foreground">{sizeOf(s)}</span>
            {onRemove && s && (
              <Button
                variant="ghost"
                className="h-6 px-1.5 text-[11px]"
                title="Bỏ slot này khỏi nhóm"
                onClick={() => onRemove(s)}
              >
                Bỏ khỏi nhóm
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
