"use client";

import { isBridgeMessage, LIVE_EDIT_NS, LIVE_EDIT_VERSION, type ParentMessage } from "@wp/live-edit-bridge";
import { isFallbackSlot, type SlotView } from "@wp/contracts";
import { ExternalLink, EyeOff, Hand, Monitor, MousePointerClick, RotateCw, Smartphone, Tablet } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Badge, Button, EmptyState, ErrorState, Skeleton } from "@/components/ui/primitives";
import { useProject } from "@/features/projects/hooks";
import { useProjectSlots } from "@/features/slots/hooks";
import { useTemplates } from "@/features/templates/hooks";
import { cn } from "@/lib/cn";
import { allSlots, LIVE_EDIT_URLS, overridesOf, toBridgeSlots } from "@/lib/live-edit";
import { rejectFileReason } from "@/lib/slot-assets";
import { VIEWPORT_WIDTH, useEditorUi, type Viewport } from "@/stores/editor-ui";
import { SlotCard, SlotEditScope, useSlotEdit } from "./slot-browser";

const VIEWPORTS: { id: Viewport; icon: typeof Monitor; label: string }[] = [
  { id: "desktop", icon: Monitor, label: "Desktop" },
  { id: "tablet", icon: Tablet, label: "Tablet" },
  { id: "mobile", icon: Smartphone, label: "Mobile" },
];

const DROP_INTERVAL_MS = 1500;

/** Đường dẫn của URL trang template; URL lạ (khác origin, không parse được) -> "/". */
function pathOf(href: string | null, origin: string | null): string {
  try {
    const u = new URL(href ?? "");
    return u.origin === origin ? u.pathname + u.search : "/";
  } catch {
    return "/";
  }
}

type Outgoing = ParentMessage extends infer T ? (T extends ParentMessage ? Omit<T, "ns"> : never) : never;

/**
 * Sửa trực tiếp trên site thật: trang template chạy trong iframe (qua dev proxy hoặc preview có script cầu nối),
 * rê chuột để thấy slot, bấm để chọn, thả file từ máy lên ảnh để thay. Ảnh thay hiện ngay trên trang.
 */
export function LiveEditor({ projectId, canEdit }: { projectId: string; canEdit: boolean }) {
  return (
    <SlotEditScope projectId={projectId} canEdit={canEdit}>
      <LiveEditorBody projectId={projectId} canEdit={canEdit} />
    </SlotEditScope>
  );
}

function LiveEditorBody({ projectId, canEdit }: { projectId: string; canEdit: boolean }) {
  const slotsQ = useProjectSlots(projectId);
  const project = useProject(projectId);
  const templates = useTemplates();
  const edit = useSlotEdit();
  const viewport = useEditorUi((s) => s.viewport);
  const setViewport = useEditorUi((s) => s.setViewport);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [connected, setConnected] = useState(false);
  const [waitedLong, setWaitedLong] = useState(false);
  const [editing, setEditing] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [found, setFound] = useState<{ key: string; visible: boolean }[]>([]);
  const [href, setHref] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const adapterKey = templates.data?.find((t) => t.id === project.data?.templateId)?.adapterKey;
  const baseUrl = adapterKey ? LIVE_EDIT_URLS[adapterKey] : undefined;
  const targetOrigin = baseUrl ? new URL(baseUrl).origin : null;

  const data = slotsQ.data && !slotsQ.data.notReady ? slotsQ.data : null;
  const slots = useMemo(() => (data ? allSlots(data) : []), [data]);
  const byKey = useMemo(() => new Map(slots.map((s) => [s.key, s])), [slots]);
  const bridgeSlots = useMemo(() => toBridgeSlots(slots), [slots]);
  const overrides = useMemo(() => overridesOf(slots), [slots]);

  const send = useCallback(
    (m: Outgoing) => {
      const win = iframeRef.current?.contentWindow;
      if (win && targetOrigin) win.postMessage({ ns: LIVE_EDIT_NS, ...m }, targetOrigin);
    },
    [targetOrigin],
  );

  // Giá trị mới nhất cho handler message (đăng ký một lần theo origin).
  const lastDropAt = useRef(0);
  const latest = useRef({ bridgeSlots, overrides, editing, selected, byKey, edit, canEdit });
  latest.current = { bridgeSlots, overrides, editing, selected, byKey, edit, canEdit };

  const sendInit = useCallback(() => {
    const l = latest.current;
    if (l.bridgeSlots.length === 0) return;
    send({ type: "init", slots: l.bridgeSlots, overrides: l.overrides, editing: l.editing, selected: l.selected });
  }, [send]);

  useEffect(() => {
    if (!targetOrigin) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== targetOrigin || e.source !== iframeRef.current?.contentWindow || !isBridgeMessage(e.data)) return;
      const m = e.data;
      const l = latest.current;
      switch (m.type) {
        case "ready":
          setConnected(true);
          setHref(m.href);
          if (m.version !== LIVE_EDIT_VERSION) toast.warning(`Script cầu nối trên trang là bản ${m.version}, editor cần bản ${LIVE_EDIT_VERSION}: build lại @wp/live-edit-bridge và khởi động lại dev proxy`);
          setFound([]);
          sendInit();
          break;
        case "select":
          setSelected(m.key);
          break;
        case "drop-file": {
          const slot = l.byKey.get(m.key);
          if (!slot) return;
          if (!l.canEdit) {
            toast.error("Bạn không có quyền sửa project này");
            return;
          }
          const reason = rejectFileReason(slot, m.file);
          if (reason) toast.error(`${slot.mergedGroup?.name ?? slot.name}: ${reason}`);
          else {
            // Message đến từ trang template: script của trang cũng gửi được "drop-file" giả. Giới hạn tần suất và
            // luôn cho hoàn tác (về ảnh trước đó) thay vì hỏi xác nhận mỗi lần thả.
            const now = Date.now();
            if (now - lastDropAt.current < DROP_INTERVAL_MS) return;
            lastDropAt.current = now;
            const prev = slot.current ? { objectKey: slot.current.objectKey, mimeType: slot.current.mimeType } : null;
            void l.edit.replaceWithFile(slot, m.file).then((ok) => {
              // Slot trong nhóm đã gộp: ảnh áp cho mọi thành viên; hoàn tác cũng áp cho cả nhóm.
              if (ok) toast(`Đã thả ${m.file.name} vào ${slot.mergedGroup?.name ?? slot.name}`, { action: { label: "Hoàn tác", onClick: () => void latest.current.edit.assign(slot, prev) } });
            });
          }
          break;
        }
        case "scan":
          setFound(m.found);
          break;
        case "navigate":
          setHref(m.href);
          break;
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [targetOrigin, sendInit]);

  // Danh sách slot hoặc ảnh thay đổi (sau khi lưu manifest, URL ký được làm mới): gửi lại cho trang.
  const slotsSig = useMemo(() => JSON.stringify([bridgeSlots, overrides]), [bridgeSlots, overrides]);
  useEffect(() => {
    if (connected) sendInit();
  }, [connected, slotsSig, sendInit]);
  useEffect(() => {
    if (connected) send({ type: "mode", editing });
  }, [connected, editing, send]);
  useEffect(() => {
    if (connected) send({ type: "busy", keys: Object.keys(edit.busy) });
  }, [connected, edit.busy, send]);

  // Trang không gửi "ready" sau một lúc: thường là mở thẳng dev server (không qua proxy) nên không có script cầu nối.
  useEffect(() => {
    setWaitedLong(false);
    if (connected || !baseUrl) return;
    const t = setTimeout(() => setWaitedLong(true), 8000);
    return () => clearTimeout(t);
  }, [connected, baseUrl, reloadKey]);

  const choose = (key: string) => {
    setSelected(key);
    send({ type: "select", key, reveal: true });
  };

  if (slotsQ.isLoading || project.isLoading || templates.isLoading) return <Skeleton className="h-96" />;
  if (slotsQ.isError) return <ErrorState message={slotsQ.error.message} onRetry={() => void slotsQ.refetch()} />;
  if (!data) return <EmptyState title="Chưa có kết quả nhận diện asset" hint="Clone project để chạy phân tích, rồi quay lại màn này." />;
  if (!baseUrl) return <NotConfigured adapterKey={adapterKey ?? "?"} />;

  const selectedSlot = selected ? byKey.get(selected) : undefined;
  const sortedFound = [...found].sort((a, b) => Number(b.visible) - Number(a.visible));

  return (
    <div className="flex h-[calc(100vh-5.5rem)] min-h-[520px] gap-3">
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-md border border-border">
        <div className="flex flex-wrap items-center gap-1 border-b border-border bg-card px-2 py-1.5">
          <div className="flex gap-1" role="group" aria-label="Chế độ">
            <Button variant={editing ? "primary" : "ghost"} aria-pressed={editing} className="h-8 px-2 text-xs" onClick={() => setEditing(true)} title="Bấm vào ảnh để chọn, thả file để thay">
              <MousePointerClick className="size-4" aria-hidden /> Chọn ảnh
            </Button>
            <Button variant={!editing ? "primary" : "ghost"} aria-pressed={!editing} className="h-8 px-2 text-xs" onClick={() => setEditing(false)} title="Dùng site như bình thường (bấm tab, slider, link)">
              <Hand className="size-4" aria-hidden /> Duyệt trang
            </Button>
          </div>
          <span className="mx-1 h-5 w-px bg-border" aria-hidden />
          {VIEWPORTS.map(({ id, icon: Icon, label }) => (
            <Button key={id} variant={viewport === id ? "outline" : "ghost"} aria-label={label} aria-pressed={viewport === id} className="h-8 px-2" onClick={() => setViewport(id)}>
              <Icon className="size-4" />
            </Button>
          ))}
          <Button
            variant="ghost"
            aria-label="Tải lại trang"
            className="h-8 px-2"
            onClick={() => {
              setConnected(false);
              setReloadKey((k) => k + 1);
            }}
          >
            <RotateCw className="size-4" />
          </Button>
          <span className="ml-1 min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground" title={href ?? baseUrl}>
            {pathOf(href, targetOrigin)}
          </span>
          <Badge kind={connected ? "good" : waitedLong ? "bad" : "info"}>{connected ? "Đã kết nối" : waitedLong ? "Không có cầu nối" : "Đang tải…"}</Badge>
          <a href={href && pathOf(href, targetOrigin) !== "/" ? new URL(pathOf(href, targetOrigin), baseUrl).toString() : baseUrl} target="_blank" rel="noreferrer" aria-label="Mở trang trong tab mới" className="rounded p-1.5 hover:bg-muted">
            <ExternalLink className="size-4" />
          </a>
        </div>
        <div className="flex min-h-0 flex-1 justify-center overflow-auto bg-muted">
          <iframe
            key={reloadKey}
            ref={iframeRef}
            title="Sửa trực tiếp trên site"
            src={baseUrl}
            // Trang template ở origin riêng; chỉ cấp đủ để site chạy (như PreviewPanel). Không cho điều hướng cửa sổ cha, popup, form.
            sandbox="allow-scripts allow-same-origin"
            referrerPolicy="no-referrer"
            style={{ width: VIEWPORT_WIDTH[viewport] }}
            className={cn("h-full bg-white", viewport !== "desktop" && "border-x border-border shadow-lg")}
          />
        </div>
        {waitedLong && !connected && (
          <p className="border-t border-border bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950 dark:text-amber-100">
            Trang không phản hồi script cầu nối. Kiểm tra dev server của template và dev proxy đang chạy, và URL trong NEXT_PUBLIC_LIVE_EDIT_URLS trỏ vào proxy chứ không phải thẳng dev server.
          </p>
        )}
      </div>

      <aside className="flex w-72 shrink-0 flex-col gap-3 overflow-y-auto" aria-label="Slot đang chọn">
        {selectedSlot ? (
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Đang chọn</p>
            <SlotCard slot={selectedSlot} as="div" />
            {selectedSlot.pairKey && byKey.get(selectedSlot.pairKey) && (
              <Button variant="ghost" className="h-7 w-full text-xs" onClick={() => choose(selectedSlot.pairKey!)}>
                Sang bản {selectedSlot.variant === "mb" ? "desktop" : "mobile"} ({byKey.get(selectedSlot.pairKey)!.name})
              </Button>
            )}
          </div>
        ) : (
          <div className="rounded-md border border-dashed border-border p-3 text-xs text-muted-foreground">
            {editing ? "Rê chuột lên trang để thấy ảnh thay được, bấm để chọn. Thả file từ máy lên ảnh để thay ngay." : "Đang ở chế độ duyệt trang. Bật \"Chọn ảnh\" để chọn và thay ảnh."}
            <br />
            Giữ <kbd className="rounded border border-border px-1">Alt</kbd> khi bấm để dùng site như bình thường.
          </div>
        )}

        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">
            Trên trang này ({found.length}/{slots.length} slot)
          </p>
          <ul className="space-y-0.5">
            {sortedFound.map(({ key, visible }) => (
              <FoundRow key={key} slot={byKey.get(key)} slotKey={key} visible={visible} active={key === selected} busy={!!edit.busy[key]} onClick={() => choose(key)} />
            ))}
          </ul>
          {connected && found.length === 0 && <p className="text-xs text-muted-foreground">Chưa thấy slot nào trên trang này.</p>}
        </div>
      </aside>
    </div>
  );
}

function FoundRow({ slot, slotKey, visible, active, busy, onClick }: { slot: SlotView | undefined; slotKey: string; visible: boolean; active: boolean; busy: boolean; onClick: () => void }) {
  const shown = slot?.current ?? slot?.original;
  return (
    <li>
      <button type="button" onClick={onClick} className={cn("flex w-full items-center gap-2 rounded px-1.5 py-1 text-left hover:bg-muted", active && "bg-muted ring-1 ring-primary")} aria-current={active || undefined}>
        <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded bg-muted">
          {shown && slot?.kind !== "video" ? <img src={shown.url} alt="" loading="lazy" className="max-h-full max-w-full object-contain" /> : null}
        </span>
        <span className={cn("min-w-0 flex-1 truncate text-xs", !visible && "text-muted-foreground")} title={slot ? `${slot.name}\n${slotKey}` : slotKey}>
          {slot?.name ?? slotKey}
        </span>
        {busy && <Badge kind="info">…</Badge>}
        {slot && isFallbackSlot(slot) && <Badge kind="warn">Ảnh dự phòng</Badge>}
        {slot?.mergedGroup && (
          <span title={`${slot.mergedGroup.name}: thay ảnh là thay cho cả nhóm`}>
            <Badge kind="info">×{slot.mergedGroup.size}</Badge>
          </span>
        )}
        {slot?.current && <Badge kind="good">Đã thay</Badge>}
        {!visible && <EyeOff className="size-3.5 shrink-0 text-muted-foreground" aria-label="Đang ẩn ở khung hình này" />}
      </button>
    </li>
  );
}

function NotConfigured({ adapterKey }: { adapterKey: string }) {
  const port = adapterKey.match(/^t(\d{3})-/)?.[1];
  const dev = port ? `4${port}` : "4030";
  const proxy = port ? `4${Number(port) + 100}` : "4130";
  return (
    <div className="max-w-2xl space-y-3 text-sm">
      <h2 className="text-lg font-semibold">Chưa bật sửa trực tiếp cho template này</h2>
      <p className="text-muted-foreground">
        Sửa trực tiếp cần trang template đang chạy, có chèn script cầu nối. Preview thật (Phase 7) chưa có, nên trên máy dev chạy dev server của template kèm dev proxy:
      </p>
      <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs">
        {`# 1. Dev server của template
cd templates/${adapterKey} && npm run dev -- -p ${dev}

# 2. Dev proxy chèn script cầu nối
pnpm --filter @wp/live-edit-bridge build
node packages/live-edit-bridge/dist/dev-proxy.js --target http://localhost:${dev} --port ${proxy} --parent ${typeof window === "undefined" ? "http://localhost:7000" : window.location.origin}

# 3. apps/web/.env.local, rồi chạy lại web
NEXT_PUBLIC_LIVE_EDIT_URLS=${adapterKey}=http://localhost:${proxy}`}
      </pre>
    </div>
  );
}
