"use client";

import {
  createContext,
  type MouseEvent,
  type ReactNode,
  useContext,
  useState,
} from "react";

import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { buildYoutubeEmbedUrl } from "@/lib/urls";

/**
 * LAYOUT/VideoModalProvider — popup xem video YouTube toàn màn hình, dùng chung cho cả trang.
 * Bản gốc: `.popup-video.popup-event` + `.popup-overlay` + popup.js + openPopup()/closeVideo().
 * Cùng một popup phục vụ nhiều nút mở (video giới thiệu ở hero, video từng nhân vật), nên
 * popup nằm trong provider thay vì tách nút mở như `layout/VideoModal` của site chỉ có một video.
 *
 * Cách dùng trong component con:
 *   const openVideo = useVideoModal();
 *   openVideo("qVBSq1oWJMc");   // ID video YouTube
 *
 * Block:
 *   - video-modal           : lớp phủ trong suốt chứa khung video ở giữa
 * Element:
 *   - video-modal-overlay   : nền tối phía sau
 * Đóng popup: bấm ra ngoài khung video (hoặc nút X nếu `hasCloseButton`).
 * Khi đóng, iframe bị gỡ `src` để video dừng phát.
 */
type OpenVideo = (youtubeId: string) => void;

const VideoModalContext = createContext<OpenVideo>(() => undefined);

interface VideoModalProviderProps {
  /** Hiện nút X ở góc (trang tin có, trang chủ không — theo bản gốc). */
  hasCloseButton?: boolean;
  children: ReactNode;
}

const POPUP_TRANSITION = "transition-all duration-300 ease-[ease]";

export function VideoModalProvider({
  hasCloseButton = false,
  children,
}: VideoModalProviderProps) {
  const [youtubeId, setYoutubeId] = useState<string | null>(null);
  const embedUrl = buildYoutubeEmbedUrl(youtubeId);
  const isOpen = embedUrl !== "";

  useBodyScrollLock(isOpen);

  const closeVideo = () => setYoutubeId(null);

  /** Bấm vào vùng trống quanh video thì đóng; bấm trong khung video thì không. */
  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) closeVideo();
  };

  return (
    <VideoModalContext value={setYoutubeId}>
      {children}

      {/* ===== Block: video-modal ===== */}
      <div
        data-block="video-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Video"
        aria-hidden={!isOpen}
        onClick={handleBackdropClick}
        className={`fixed top-1/2 left-1/2 z-1000 flex h-full w-full items-center justify-center pt-31 pr-50 pb-40 pl-70 mb:p-50 ${POPUP_TRANSITION} ${
          isOpen
            ? "visible opacity-100 [transform:translate(-50%,-50%)_scale(1)]"
            : "invisible opacity-0 [transform:translate(-50%,-50%)_scale(0.9)]"
        }`}
      >
        {hasCloseButton && (
          <button
            type="button"
            aria-label="Đóng video"
            onClick={closeVideo}
            className="absolute top-50 right-50 flex h-42 w-42 cursor-pointer items-center justify-center bg-[url(/assets/images/common/btn-close.png)] bg-contain bg-center bg-no-repeat transition-transform duration-300 ease-[ease] hover:rotate-90"
          />
        )}
        <div className="h-[32.25vw] w-1100 mb:h-500 mb:w-full">
          {isOpen && (
            <iframe
              src={embedUrl}
              title="Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture;"
              allowFullScreen
              className="block h-full w-full border-0"
            />
          )}
        </div>
      </div>

      {/* ===== Element: video-modal-overlay ===== */}
      <div
        data-element="video-modal-overlay"
        onClick={closeVideo}
        className={`fixed top-0 left-0 z-999 h-full w-full bg-[#000000cf] ${POPUP_TRANSITION} ${
          isOpen ? "visible opacity-100" : "invisible opacity-0"
        }`}
      />
    </VideoModalContext>
  );
}

/** Lấy hàm mở popup video. Truyền ID YouTube; ID rỗng/không hợp lệ thì không mở. */
export function useVideoModal(): OpenVideo {
  return useContext(VideoModalContext);
}
