import Link from "next/link";

import { SectionShell } from "@/components/ui/SectionShell";
import { HOME_SECTIONS } from "@/content/sections";
import { HOME_PATH } from "@/lib/urls";

/**
 * SECTION/HOME/HeroSection — màn hình đầu tiên với video nền (bản gốc: `#page1`).
 *
 * Lớp (layer) từ dưới lên:
 *   1. Ảnh nền (poster, do SectionShell render)
 *   2. hero-video : video nền tự phát, có bản riêng cho desktop / mobile
 *   3. hero-top   : logo game, nhãn 18+, logo Vplay
 *      hero-title : ảnh slogan (cùng lớp với hero-top)
 *
 * Hiệu ứng: ảnh slogan "bay vào" mỗi khi section vào khung nhìn.
 */

const COMMON_DIR = "/assets/images/common";
const VIDEO_CLASS = "h-full w-full object-cover";

export function HeroSection() {
  return (
    <SectionShell
      name="hero"
      id={HOME_SECTIONS.hero.id}
      backgroundPc="/assets/images/home/hero/bg-hero.jpg"
      backgroundMobile="/assets/images/home/hero/bg-hero--mb.jpg"
      innerClassName="pt-20 mb:pt-130"
    >
      {/* ===== Layer: hero-video ===== */}
      <div data-block="hero-video" className="absolute top-0 left-0 z-1 h-full w-full">
        <video
          src="/assets/videos/hero-intro--pc.mp4"
          autoPlay
          loop
          muted
          playsInline
          className={`block mb:hidden ${VIDEO_CLASS}`}
        />
        <video
          src="/assets/videos/hero-intro--mb.mp4"
          autoPlay
          loop
          muted
          playsInline
          className={`hidden mb:block ${VIDEO_CLASS}`}
        />
      </div>

      {/* ===== Layer: hero-top ===== */}
      <div data-block="hero-top" className="relative z-2">
        {/* Logo game */}
        <div className="ml-380 block w-330 mb:mx-auto mb:w-418">
          <Link href={HOME_PATH} title="Giang hồ kỳ ngộ">
            <img
              src={`${COMMON_DIR}/logo-game.png`}
              alt="Giang Hồ Kỳ Ngộ"
              className="block h-auto w-full"
            />
          </Link>
        </div>

        {/* Nhãn giới hạn độ tuổi. Mobile: bản gốc không ghi đè `bottom` nên giữ giá trị vw của desktop. */}
        <div className="absolute bottom-30 left-15 w-305 mb:top-25 mb:right-20 mb:bottom-[1.5625vw] mb:left-auto mb:w-155">
          <img
            src={`${COMMON_DIR}/badge-age-18.png`}
            alt="18+"
            className="block h-auto w-full"
          />
        </div>

        {/* Logo nhà phát hành */}
        <div className="absolute top-0 right-20 w-157 mb:top-100 mb:right-30 mb:w-130">
          <img
            src={`${COMMON_DIR}/logo-vplay-white.png`}
            alt="Vplay"
            className="block h-auto w-full"
          />
        </div>

        {/* Ảnh slogan: ẩn sẵn, bay vào khi section trong khung nhìn */}
        <div
          data-block="hero-title"
          className="mx-auto mt-440 w-1036 opacity-0 group-data-[in-view=true]/section:animate-fly-in mb:mt-716 mb:w-990"
        >
          <img
            src={`${COMMON_DIR}/text-slogan.png`}
            alt="Hữu duyên gặp gỡ - Xưng bá võ lâm"
            className="block h-auto w-full"
          />
        </div>
      </div>
    </SectionShell>
  );
}
