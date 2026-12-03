"use client";

import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * UI/HoverTooltip — khung nổi hiện phía trên phần tử khi rê chuột
 * (thay cho `react-tippy` của bản gốc, vốn không chạy được với React 19).
 *
 * Giống bản gốc: khung nổi render thẳng vào <body> nên KHÔNG bị scale theo
 * sân khấu (số đo của `content` là px thật), cách mép trên phần tử gốc một khoảng nhỏ,
 * nền trong suốt (hình nền do `content` tự mang), không tràn ra ngoài màn hình
 * (chừa lề 5px) và lật xuống dưới phần tử khi phía trên không đủ chỗ.
 *
 * Căn ngang: react-tippy (Popper.js) tính tâm theo chiều rộng bố cục CHƯA scale của phần tử
 * gốc, nên khi sân khấu bị thu nhỏ (màn hình < 1920px) khung lệch trái so với tâm thật.
 * Ở đây giữ đúng công thức đó (tâm = mép phải - nửa chiều rộng bố cục) để khớp bản live.
 */

/** Khoảng cách giữa khung nổi và phần tử gốc (mặc định của tippy). */
const TOOLTIP_GAP_PX = 10;
/** Lề tối thiểu giữa khung nổi và mép màn hình (padding của Popper.js). */
const VIEWPORT_MARGIN_PX = 5;

interface TooltipAnchor {
  /** Tâm ngang tính theo công thức của Popper (xem chú thích đầu file). */
  centerX: number;
  /** Mép trên và mép dưới của phần tử gốc. */
  top: number;
  bottom: number;
}

interface HoverTooltipProps {
  /** Nội dung khung nổi. */
  content: ReactNode;
  children: ReactNode;
}

interface TooltipPlacement {
  left: number;
  top: number;
}

/** Tính vị trí cuối cùng từ kích thước thật của khung nổi. */
function placeTooltip(anchor: TooltipAnchor, width: number, height: number): TooltipPlacement {
  const maxLeft = window.innerWidth - VIEWPORT_MARGIN_PX - width;
  const left = Math.max(VIEWPORT_MARGIN_PX, Math.min(anchor.centerX - width / 2, maxLeft));
  const topAbove = anchor.top - TOOLTIP_GAP_PX - height;
  const top = topAbove >= VIEWPORT_MARGIN_PX ? topAbove : anchor.bottom + TOOLTIP_GAP_PX;
  return { left, top };
}

export function HoverTooltip({ content, children }: HoverTooltipProps) {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const [anchor, setAnchor] = useState<TooltipAnchor | null>(null);
  const [placement, setPlacement] = useState<TooltipPlacement | null>(null);

  const show = () => {
    // Đo theo phần tử con (ảnh) vì lớp bọc là inline, không có khung riêng.
    const target = (anchorRef.current?.firstElementChild ?? anchorRef.current) as HTMLElement | null;
    const rect = target?.getBoundingClientRect();
    if (!target || !rect) return;
    setAnchor({
      centerX: rect.right - target.offsetWidth / 2,
      top: rect.top,
      bottom: rect.bottom,
    });
  };
  const hide = () => {
    setAnchor(null);
    setPlacement(null);
  };

  // Đặt vị trí sau khi khung nổi đã có kích thước (trước khi trình duyệt vẽ).
  useLayoutEffect(() => {
    const tooltip = tooltipRef.current;
    if (!anchor || !tooltip) return;
    setPlacement(placeTooltip(anchor, tooltip.offsetWidth, tooltip.offsetHeight));
  }, [anchor]);

  return (
    // Lớp bọc `inline` giống react-tippy để không làm đổi kích thước phần tử cha.
    <div ref={anchorRef} onMouseEnter={show} onMouseLeave={hide} className="inline max-w-full">
      {children}
      {anchor &&
        createPortal(
          <div
            ref={tooltipRef}
            role="tooltip"
            data-element="hover-tooltip"
            style={{
              left: placement?.left ?? 0,
              top: placement?.top ?? 0,
              visibility: placement ? "visible" : "hidden",
            }}
            className="fixed z-[9999] pointer-events-none"
          >
            {content}
          </div>,
          document.body,
        )}
    </div>
  );
}
