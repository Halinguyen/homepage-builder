"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { IoIosCloseCircle } from "react-icons/io";

import { LAYOUT_IDS } from "@/lib/scroll";

/**
 * LAYOUT/VideoModal — popup phát video nhúng (bản gốc: `VideoTrailer`, dùng Modal của MUI).
 * Render thẳng vào <body> nên KHÔNG bị scale theo sân khấu: số đo là px thật.
 *
 * Block: video-modal. Đóng bằng nút X hoặc phím Esc. Khi mở sẽ khoá cuộn của khung trang.
 */
interface VideoModalProps {
  /** URL nhúng của trình phát (iframe). */
  src: string;
  onClose: () => void;
}

export function VideoModal({ src, onClose }: VideoModalProps) {
  // Khoá cuộn trang khi popup mở (bản gốc: thêm class `no-scroll` vào khung cuộn).
  useEffect(() => {
    const scaleWrapper = document.getElementById(LAYOUT_IDS.scaleWrapper);
    scaleWrapper?.classList.add("no-scroll");
    return () => scaleWrapper?.classList.remove("no-scroll");
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return createPortal(
    <div role="dialog" aria-modal="true" data-block="video-modal" className="fixed inset-0 z-[1300]">
      {/* Lớp phủ tối */}
      <div aria-hidden="true" className="fixed inset-0 -z-[1] bg-black/50" />
      <div className="w-full h-full flex items-center justify-center modal-wide:px-0 px-16">
        <div className="pc:w-920 w-full relative">
          <button
            type="button"
            aria-label="Đóng video"
            className="absolute -top-56 right-8 pc:right-16"
            onClick={onClose}
          >
            <IoIosCloseCircle size={50} />
          </button>
          <iframe
            title="Video"
            className="rounded-lg w-full aspect-[2560/1440] outline-none"
            src={src}
            allowFullScreen
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}
