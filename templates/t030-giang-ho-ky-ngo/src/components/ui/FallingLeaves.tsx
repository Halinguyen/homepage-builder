"use client";

import { type CSSProperties, useEffect, useState } from "react";

/**
 * UI/FallingLeaves — hiệu ứng lá rơi phủ trên một section.
 * Bản gốc: `.leaves-container` + hàm `initLeavesEffect()` trong index.js.
 *
 * Lá được sinh ngẫu nhiên SAU khi trang hiển thị (tránh lệch giữa server và
 * trình duyệt). Lớp phủ chỉ hiện khi `isActive` = section đang trong khung nhìn.
 */

/** Số lá mỗi section (bản gốc: 20, "reduced for performance"). */
const LEAF_COUNT = 20;
/** Trì hoãn tạo lá để không chặn lần vẽ đầu (bản gốc: setTimeout 100ms). */
const LEAF_INIT_DELAY_MS = 100;

const LEAF_IMAGES = [1, 2, 3, 4, 5, 6, 7].map(
  (index) => `/assets/images/effects/effect-leaf-${index}.png`,
);

interface Leaf {
  id: number;
  style: CSSProperties;
}

/** Sinh thông số ngẫu nhiên cho từng lá (công thức giữ nguyên bản gốc). */
function createLeaves(): Leaf[] {
  return Array.from({ length: LEAF_COUNT }, (_, id) => {
    const image = LEAF_IMAGES[Math.floor(Math.random() * LEAF_IMAGES.length)];
    return {
      id,
      style: {
        left: `${Math.random() * 100}%`,
        backgroundImage: `url(${image})`,
        animationDuration: `${Math.random() * 8 + 6}s`,
        animationDelay: `${Math.random() * 5}s`,
        // Biến CSS: cỡ lá, độ trôi ngang và góc xoay (đơn vị vw gốc, không theo hệ thiết kế).
        "--sz": `${Math.random() * 2 + 1.5}vw`,
        "--tx": `${(Math.random() - 0.5) * 50}vw`,
        "--rot": `${Math.random() * 360 + 180}deg`,
      } as CSSProperties,
    };
  });
}

export function FallingLeaves({ isActive }: { isActive: boolean }) {
  const [leaves, setLeaves] = useState<Leaf[]>([]);

  useEffect(() => {
    const timeoutId = window.setTimeout(
      () => setLeaves(createLeaves()),
      LEAF_INIT_DELAY_MS,
    );
    return () => window.clearTimeout(timeoutId);
  }, []);

  return (
    <div
      aria-hidden="true"
      data-element="falling-leaves"
      className={`pointer-events-none absolute top-0 left-0 z-5 h-full w-full overflow-hidden transition-opacity duration-1000 ease-[ease] ${
        isActive ? "opacity-100" : "opacity-0"
      }`}
    >
      {leaves.map((leaf) => (
        <div
          key={leaf.id}
          style={leaf.style}
          className="animate-leaf-fall absolute top-[-10%] h-(--sz) w-(--sz) origin-center bg-contain bg-center bg-no-repeat opacity-0 drop-shadow-[0_0_5px_rgba(0,0,0,0.3)] will-change-[transform,opacity] mb:h-[calc(var(--sz)+0.5vw)] mb:w-[calc(var(--sz)+0.5vw)]"
        />
      ))}
    </div>
  );
}
