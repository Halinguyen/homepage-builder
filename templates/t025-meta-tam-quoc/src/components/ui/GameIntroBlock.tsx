import Link from "next/link";

import { IntroVideoButton } from "@/components/ui/IntroVideoButton";
import { PAGE_META, STATIC_LINKS } from "@/config/site.config";
import { HOME_PATH } from "@/lib/urls";

/**
 * UI/GameIntroBlock — cụm giới thiệu game: logo game, logo Vplay, ảnh slogan,
 * nút xem video (bản gốc: nội dung của `.section-1`).
 * Dùng ở hero trang chủ và ở đầu trang tin tức / chi tiết tin.
 *
 * Desktop: logo và slogan canh giữa. Mobile: cả cụm dồn sang nửa phải bằng
 * margin tính theo vw (giữ nguyên giá trị vw của bản gốc).
 *
 * `variant` chỉ khác vị trí logo Vplay ở mobile:
 *   "home" cách đỉnh 200px thiết kế | "news" cách đỉnh 54px thiết kế
 */
interface GameIntroBlockProps {
  variant: "home" | "news";
}

const COMMON_DIR = "/assets/images/common";
const IMAGE_CLASS = "block h-auto w-full";

const VPLAY_MOBILE_TOP: Record<GameIntroBlockProps["variant"], string> = {
  home: "mb:top-200",
  news: "mb:top-54",
};

export function GameIntroBlock({ variant }: GameIntroBlockProps) {
  return (
    <>
      {/* Logo game: phát sáng nhấp nháy */}
      <h1 className="relative z-3 mx-auto block w-259 mb:mx-[58vw] mb:w-264">
        <Link href={HOME_PATH} title={PAGE_META.logoAlt} className="block h-full w-full animate-logo-glow">
          <img src={`${COMMON_DIR}/logo-game.png`} alt={PAGE_META.logoAlt} className={IMAGE_CLASS} />
        </Link>
      </h1>

      {/* Logo nhà phát hành */}
      <a
        href={STATIC_LINKS.publisher}
        title="Vplay"
        target="_blank"
        rel="noopener noreferrer"
        className={`absolute top-15 right-15 z-2 w-190 mb:right-auto mb:left-15 mb:w-127 ${VPLAY_MOBILE_TOP[variant]}`}
      >
        <img src={`${COMMON_DIR}/logo-vplay-white.png`} alt="Vplay" className={IMAGE_CLASS} />
      </a>

      {/* Ảnh slogan: lắc nhẹ + phát sáng */}
      <div data-block="hero-title" className="relative z-1 mx-auto -mt-20 block w-565 animate-slogan mb:mx-[56vw] mb:-mt-27 mb:w-367">
        <img
          src={`${COMMON_DIR}/text-slogan.png`}
          alt="Chiến Tam Quốc - Chuẩn Meta"
          className={IMAGE_CLASS}
        />
      </div>

      {/* Nút xem video */}
      <IntroVideoButton className="mx-auto -mt-60 w-308 mb:mx-[68vw] mb:mt-0 mb:w-171" />
    </>
  );
}
