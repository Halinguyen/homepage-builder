"use client";

import type { TemplateDto } from "@wp/contracts";
import { Skeleton } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";
import { templateCode, templateInitial } from "@/lib/template-card";

/**
 * Chọn template dạng lưới thẻ (avatar + tên), thẻ đang chọn có viền nhấn; thẻ template bị tắt thì mờ và không bấm được.
 * Dùng `role="radiogroup"` để bàn phím/đọc màn hình hiểu là chọn một.
 */
export function TemplatePicker({
  templates,
  value,
  onChange,
  isLoading,
  error,
}: {
  templates: TemplateDto[] | undefined;
  value: string | undefined;
  onChange: (templateId: string) => void;
  isLoading?: boolean;
  error?: string;
}) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-2.5">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-14" />
        ))}
      </div>
    );
  }
  const errorText = error && (
    <p role="alert" className="mt-1 text-xs text-destructive">
      {error}
    </p>
  );

  if (!templates?.length) {
    // Vẫn hiện lỗi validate: không có template thì bấm "Tạo project" phải báo, không im lặng.
    return (
      <div>
        <p className="text-xs text-muted-foreground">Chưa có template nào. Cần đăng ký template trước khi tạo project.</p>
        {errorText}
      </div>
    );
  }

  return (
    <div>
      <div role="radiogroup" aria-label="Chọn template" className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-2.5">
        {templates.map((t) => {
          const selected = value === t.id;
          const disabled = t.status !== "ACTIVE";
          const code = templateCode(t.adapterKey);
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(t.id)}
              title={disabled ? "Template này đang bị tắt" : undefined}
              data-testid={`template-${t.adapterKey}`}
              className={cn(
                "flex items-center gap-2.5 rounded-md border border-border bg-card p-2.5 text-left hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50",
                selected && "border-primary ring-2 ring-primary/20",
              )}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-md bg-muted text-base font-semibold" aria-hidden>
                {templateInitial(t.name)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold leading-tight">{t.name}</span>
                {code && <span className="block font-mono text-xs text-muted-foreground">{code}</span>}
              </span>
            </button>
          );
        })}
      </div>
      {errorText}
    </div>
  );
}
