"use client";

import { toSafeUrl } from "@/lib/urls";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * LAYOUT/VideoModal — popup phát video trailer phủ toàn màn hình
 * (bản gốc: `components/VideoTrailer.tsx`). Mở khi bấm nút Play ở HeroSection.
 * Video là link nhúng YouTube lấy từ API config (`introYoutubeEmbedLink`).
 */
export function VideoModal({ onClose }: { onClose: () => void }) {
  const config = useSiteConfig();
  const videoUrl = toSafeUrl(config?.introYoutubeEmbedLink);

  return (
    <div
      data-block="video-modal"
      className="fixed w-full h-full bg-[rgba(9,9,9,0.8)] items-center justify-center flex z-50 top-0"
    >
      {/* Nút đóng */}
      <div className="absolute top-8 right-8 pc:top-16 pc:right-16 cursor-pointer">
        <svg
          role="button"
          aria-label="Đóng video"
          onClick={onClose}
          stroke="white"
          fill="white"
          strokeWidth="0"
          viewBox="0 0 512 512"
          height="50"
          width="50"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            stroke="black"
            d="M256 48C141.1 48 48 141.1 48 256s93.1 208 208 208 208-93.1 208-208S370.9 48 256 48zm52.7 283.3L256 278.6l-52.7 52.7c-6.2 6.2-16.4 6.2-22.6 0-3.1-3.1-4.7-7.2-4.7-11.3 0-4.1 1.6-8.2 4.7-11.3l52.7-52.7-52.7-52.7c-3.1-3.1-4.7-7.2-4.7-11.3 0-4.1 1.6-8.2 4.7-11.3 6.2-6.2 16.4-6.2 22.6 0l52.7 52.7 52.7-52.7c6.2-6.2 16.4-6.2 22.6 0 6.2 6.2 6.2 16.4 0 22.6L278.6 256l52.7 52.7c6.2 6.2 6.2 16.4 0 22.6-6.2 6.3-16.4 6.3-22.6 0z"
          ></path>
        </svg>
      </div>
      {/* Khung video */}
      <div className="pc:w-920 w-full  h-full flex items-center justify-center modal-wide:px-0 px-16">
        {videoUrl !== "#" && (
          <iframe
            title="Video trailer"
            className="rounded-lg w-full aspect-[2560/1440] focus:outline-none outline-none  pc:object-center origin-top pc:origin-center  object-cover"
            src={videoUrl}
            allowFullScreen
          ></iframe>
        )}
      </div>
    </div>
  );
}
