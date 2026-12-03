"use client";

import { useEffect, useRef, useState } from "react";
import { HexAlphaColorPicker, HexColorInput } from "react-colorful";
import { cn } from "@/lib/cn";
import { isValidHex, normalizeHex } from "@/lib/theme-colors";

/** Nền ô bàn cờ để thấy được độ trong suốt của màu. */
const CHECKER = "repeating-conic-gradient(#d4d4d4 0% 25%, #ffffff 0% 50%) 50% / 10px 10px";

/**
 * Ô chọn màu: ô màu bấm để mở bảng chọn (có kênh alpha) + ô nhập mã hex.
 * Luôn trả giá trị đã chuẩn hoá theo `normalizeHex` (dạng manifest chấp nhận).
 */
export function ColorField({ value, onChange, label }: { value: string; onChange: (hex: string) => void; label: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const valid = isValidHex(value);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const emit = (hex: string) => {
    const n = normalizeHex(hex);
    if (n && n !== value) onChange(n);
  };

  return (
    <div ref={rootRef} className="relative flex items-center gap-2">
      <button
        type="button"
        aria-label={`Chọn màu ${label}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="size-8 shrink-0 cursor-pointer overflow-hidden rounded-md border border-border"
        style={{ background: CHECKER }}
      >
        <span className="block size-full" style={{ background: valid ? value : "transparent" }} />
      </button>
      <HexColorInput
        aria-label={`Mã màu ${label}`}
        color={valid ? value : ""}
        onChange={emit}
        alpha
        prefixed
        className={cn(
          "w-28 rounded-md border bg-card px-2 py-1 font-mono text-sm outline-none focus:ring-2 focus:ring-primary/30",
          valid ? "border-border" : "border-destructive",
        )}
      />
      {open && (
        <div role="dialog" aria-label={`Bảng chọn màu ${label}`} className="absolute top-10 left-0 z-20 rounded-lg border border-border bg-card p-3 shadow-lg">
          <HexAlphaColorPicker color={valid ? value : "#000000"} onChange={emit} />
        </div>
      )}
    </div>
  );
}
