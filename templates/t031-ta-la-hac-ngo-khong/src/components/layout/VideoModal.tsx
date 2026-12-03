"use client";

import { useEffect } from "react";

import { SITE } from "@/config/site.config";

/**
 * LAYOUT/VideoModal — hộp thoại phát video trailer (YouTube nhúng) phủ toàn màn hình.
 * Bản gốc: `#videoModal` + các hàm `openVideoModal` / `closeVideoModal` trong index.js.
 *
 * - Mở: gắn URL video (thêm `autoplay=1`) vào iframe và khoá cuộn trang.
 * - Đóng: bấm nút X, bấm nền tối hoặc phím Esc; gỡ URL để video dừng hẳn.
 */

const ICON_CLOSE = "/assets/images/layout/video-modal/icon-close.png";
const IFRAME_ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

/** Thêm `autoplay=1` vào link nhúng nếu chưa có. */
function withAutoplay(videoUrl: string): string {
  if (!videoUrl || videoUrl.includes("autoplay=")) return videoUrl;
  return `${videoUrl}${videoUrl.includes("?") ? "&" : "?"}autoplay=1`;
}

interface VideoModalProps {
  isOpen: boolean;
  /** Link nhúng video (API config: `introYoutubeEmbedLink`); rỗng = chưa có video. */
  videoUrl: string;
  onClose: () => void;
}

export function VideoModal({ isOpen, videoUrl, onClose }: VideoModalProps) {
  // Khoá cuộn trang (trang cuộn trên <body>) và lắng nghe phím Esc khi đang mở.
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div
      data-block="video-modal"
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-9999 flex items-center justify-center transition-opacity duration-350 ease-[ease] ${
        isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {/* Nền tối: bấm để đóng */}
      <div
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-black/85 backdrop-blur-[4px]"
      />

      <div
        className={`relative z-1 w-1000 transition-transform duration-350 ease-[ease] mb:mx-auto mb:w-[90vw] ${
          isOpen ? "scale-100" : "scale-95"
        }`}
      >
        <button
          type="button"
          aria-label="Đóng video"
          onClick={onClose}
          className="absolute -top-20 -right-20 z-10 h-40 w-40 cursor-pointer transition-all duration-300 hover:scale-115 hover:rotate-90 mb:-top-40 mb:-right-40 mb:h-60 mb:w-60"
        >
          <img src={ICON_CLOSE} alt="" className="block h-auto w-full" />
        </button>

        {/* Khung 16:9 */}
        <div className="relative h-0 w-full bg-black pb-[56.25%]">
          <iframe
            src={isOpen && videoUrl ? withAutoplay(videoUrl) : undefined}
            title={SITE.trailerTitle}
            allow={IFRAME_ALLOW}
            allowFullScreen
            className="absolute top-0 left-0 h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
