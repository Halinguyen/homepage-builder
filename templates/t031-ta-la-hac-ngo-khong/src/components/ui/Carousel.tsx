"use client";

import {
  type PointerEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";

/**
 * UI/Carousel — slider một ảnh mỗi lần, thay cho Owl Carousel v1 (jQuery) của bản gốc.
 *
 * Cấu trúc DOM bám theo Owl để style 1:1:
 *   root                (.owl-carousel)       khung định vị
 *   ├─ viewport         (.owl-wrapper-outer)  khung cắt
 *   │   └─ track        (.owl-wrapper)        dải trượt ngang
 *   │       └─ slide    (.owl-item)           mỗi slide rộng bằng viewport
 *   └─ controls         (.owl-controls)       chỉ hiện khi có > 1 slide
 *       ├─ buttons      (.owl-buttons)  prev (.owl-prev) / next (.owl-next)
 *       └─ pagination   (.owl-pagination)  các chấm (.owl-page)
 *
 * Hành vi giữ theo Owl v1: tự chạy, hết slide cuối thì quay về đầu,
 * vuốt ngang để chuyển slide.
 */

/** Thời lượng trượt (ms) theo mặc định của Owl v1. */
const SLIDE_SPEED = { button: 200, pagination: 800, rewind: 1000 } as const;
/** Kéo quá ngưỡng này (px) mới tính là vuốt chuyển slide. */
const SWIPE_THRESHOLD_PX = 50;

export interface CarouselClassNames {
  root?: string;
  viewport?: string;
  /** Dải trượt ngang (bản gốc: `.owl-wrapper`). */
  track?: string;
  slide?: string;
  controls?: string;
  buttons?: string;
  prevButton?: string;
  nextButton?: string;
  pagination?: string;
  dot?: string;
  dotActive?: string;
  dotInactive?: string;
}

interface CarouselProps {
  /** Nội dung từng slide. */
  slides: ReactNode[];
  /** Chu kỳ tự chạy (ms). Bỏ trống = không tự chạy. */
  autoPlayMs?: number;
  /** Hiện nút prev/next. */
  hasNavigation?: boolean;
  /** Hiện chấm phân trang. */
  hasPagination?: boolean;
  /** Tên block của slider, ghi ra `data-block` và aria-label (vd: "banner-slider"). */
  name: string;
  classNames?: CarouselClassNames;
}

export function Carousel({
  slides,
  autoPlayMs,
  hasNavigation = false,
  hasPagination = false,
  name,
  classNames = {},
}: CarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [speedMs, setSpeedMs] = useState<number>(SLIDE_SPEED.button);
  const dragStartXRef = useRef<number | null>(null);

  const slideCount = slides.length;
  const hasControls = slideCount > 1 && (hasNavigation || hasPagination);

  const goTo = (index: number, speed: number) => {
    setSpeedMs(speed);
    setActiveIndex(index);
  };

  /** Sang slide kế; ở slide cuối thì tua về đầu (rewind). */
  const goNext = (speed: number) => {
    const isLast = activeIndex >= slideCount - 1;
    goTo(isLast ? 0 : activeIndex + 1, isLast ? SLIDE_SPEED.rewind : speed);
  };

  /** Về slide trước; ở slide đầu thì tua tới cuối. */
  const goPrev = (speed: number) => {
    const isFirst = activeIndex <= 0;
    goTo(isFirst ? slideCount - 1 : activeIndex - 1, isFirst ? SLIDE_SPEED.rewind : speed);
  };

  /** Bước tự chạy: luôn đọc được slide hiện tại mà không phải tạo lại interval. */
  const autoAdvance = useEffectEvent(() => goNext(SLIDE_SPEED.pagination));

  useEffect(() => {
    if (!autoPlayMs || slideCount <= 1) return;
    const intervalId = window.setInterval(autoAdvance, autoPlayMs);
    return () => window.clearInterval(intervalId);
  }, [autoPlayMs, slideCount]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragStartXRef.current = event.clientX;
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const startX = dragStartXRef.current;
    dragStartXRef.current = null;
    if (startX === null || slideCount <= 1) return;
    const deltaX = event.clientX - startX;
    if (deltaX <= -SWIPE_THRESHOLD_PX && activeIndex < slideCount - 1) {
      goTo(activeIndex + 1, SLIDE_SPEED.button);
    } else if (deltaX >= SWIPE_THRESHOLD_PX && activeIndex > 0) {
      goTo(activeIndex - 1, SLIDE_SPEED.button);
    }
  };

  return (
    <div
      data-block={name}
      aria-roledescription="carousel"
      className={`relative ${classNames.root ?? ""}`}
    >
      <div
        className={`relative w-full touch-pan-y overflow-hidden ${classNames.viewport ?? ""}`}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <div
          className={`flex ${classNames.track ?? ""}`}
          style={{
            transform: `translate3d(-${activeIndex * 100}%, 0, 0)`,
            transition: `transform ${speedMs}ms ease`,
          }}
        >
          {slides.map((slide, index) => (
            <div
              key={index}
              aria-hidden={index !== activeIndex}
              className={`w-full shrink-0 ${classNames.slide ?? ""}`}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>

      {hasControls && (
        <div className={`select-none ${classNames.controls ?? ""}`}>
          {hasPagination && (
            <div className={classNames.pagination}>
              {slides.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Tới slide ${index + 1}`}
                  aria-current={index === activeIndex}
                  onClick={() => goTo(index, SLIDE_SPEED.pagination)}
                  className={`${classNames.dot ?? ""} ${
                    index === activeIndex
                      ? (classNames.dotActive ?? "")
                      : (classNames.dotInactive ?? "")
                  }`}
                />
              ))}
            </div>
          )}
          {hasNavigation && (
            <div className={classNames.buttons}>
              <button
                type="button"
                aria-label="Slide trước"
                onClick={() => goPrev(SLIDE_SPEED.button)}
                className={classNames.prevButton}
              />
              <button
                type="button"
                aria-label="Slide sau"
                onClick={() => goNext(SLIDE_SPEED.button)}
                className={classNames.nextButton}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
