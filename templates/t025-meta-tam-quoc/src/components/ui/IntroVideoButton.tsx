"use client";

import { useState } from "react";

import { VideoModal } from "@/components/layout/VideoModal";

/**
 * UI/IntroVideoButton — nút "Xem video" mở popup video giới thiệu
 * (bản gốc: `.btn-video`). Popup: `layout/VideoModal`.
 */
interface IntroVideoButtonProps {
  /** Class kích thước và vị trí của nút (khác nhau giữa desktop/mobile). */
  className?: string;
}

export function IntroVideoButton({ className = "" }: IntroVideoButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        title="Xem video"
        onClick={() => setIsOpen(true)}
        className={`block animate-logo-pulse cursor-pointer transition-all duration-200 hover:animate-logo-pulse-hover ${className}`}
      >
        <img
          src="/assets/images/common/btn-video.png"
          alt="Play Video"
          className="block h-auto w-full"
        />
      </button>

      {isOpen && <VideoModal onClose={() => setIsOpen(false)} />}
    </>
  );
}
