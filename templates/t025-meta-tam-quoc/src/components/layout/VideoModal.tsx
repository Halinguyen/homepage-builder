"use client";

import { createPortal } from "react-dom";

import { STATIC_LINKS } from "@/config/site.config";

/**
 * LAYOUT/VideoModal — popup phát video giới thiệu (bản gốc: `#modal-video`).
 * Nút mở popup: `ui/IntroVideoButton`.
 *
 * Block: video-modal. Popup được gắn thẳng vào <body> (portal) để nằm trên mọi lớp
 * nổi khác. Đóng popup: bấm nút X hoặc bấm vào nền tối.
 * Khác bản gốc: iframe video chỉ được tạo khi popup được render (bản gốc tạo sẵn từ
 * lúc tải trang) để không gọi dịch vụ ngoài khi chưa cần; đóng popup là dừng video.
 */
interface VideoModalProps {
  onClose: () => void;
}

export function VideoModal({ onClose }: VideoModalProps) {
  return createPortal(
    <div
      data-block="video-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Video giới thiệu"
      onClick={onClose}
      className="fixed inset-0 z-2000 flex h-screen w-screen animate-fade-in items-center justify-center bg-black/70"
    >
      {/* Khung video: kích thước cố định bằng px như bản gốc, 3 mức theo màn hình */}
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative h-[528px] w-[939px] mb:h-[430px] mb:w-[764px] modal-phone:h-[169px] modal-phone:w-[300px]"
      >
        <button
          type="button"
          title="Đóng"
          onClick={onClose}
          className="absolute -top-38 -right-38 z-10 block h-48 w-48 animate-close-button cursor-pointer mb:-top-48 mb:right-0 mb:-mt-12 mb:-ml-12 mb:flex mb:flex-col mb:justify-center"
        >
          <img
            src="/assets/images/common/btn-close.png"
            alt="Đóng"
            className="block h-auto w-full"
          />
        </button>
        <div className="flex h-full w-full items-center justify-center">
          <iframe
            src={STATIC_LINKS.introVideoEmbed}
            title="Video giới thiệu"
            allow="autoplay; fullscreen"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}
