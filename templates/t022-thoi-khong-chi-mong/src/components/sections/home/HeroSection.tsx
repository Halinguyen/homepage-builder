"use client";

import Link from "next/link";
import { useRef } from "react";

import { ParticlesBackground } from "@/components/ui/ParticlesBackground";
import { STATIC_LINKS } from "@/config/site.config";
import { useInView } from "@/hooks/useInView";
import { HOME_PATH } from "@/lib/urls";
import { useSiteConfig } from "@/providers/SiteConfigProvider";
import { useVideoModal } from "@/providers/VideoModalProvider";

/**
 * SECTION/HOME/HeroSection — màn hình đầu tiên của MỌI trang (bản gốc: `.section1`).
 * Không có ảnh nền riêng: phần hình nằm trên ảnh nền chung của trang (PageBackdrop).
 *
 * Lớp (layer):
 *   1. particles : hạt sáng nối dây phủ kín section
 *   2. hero-top  : logo game, nhãn 18+ (chỉ trang chủ), logo Vplay
 *   3. hero-title: ảnh slogan + nút play mở video giới thiệu
 *
 * Hiệu ứng: khi khối slogan nằm trọn trong màn hình thì slogan hiện dần lặp lại,
 * nút play phóng to thu nhỏ. Ở mobile hai hiệu ứng này luôn chạy.
 *
 * `name` (ghi ra `data-section` và `id` = `section-{name}`):
 *   - "hero": trang chủ; có nhãn 18+; nút play mở video theo API config `ID_VIDEO_YOUTUBE`.
 *   - "news-banner": trang tin (qua NewsBannerSection); không có nhãn 18+;
 *     nút play mở video cố định (STATIC_LINKS.newsPageIntroYoutubeId).
 */

const COMMON_DIR = "/assets/images/common";
/** Link ảnh trong hero sáng lên và phóng nhẹ khi hover (bản gốc: `.section1 a:hover`). */
const HERO_LINK_HOVER_CLASS =
  "transition-all duration-300 ease-[ease] hover:brightness-120 hover:[transform:scale(1.05)]";
const IMAGE_CLASS = "block h-auto w-full";
const SLOGAN_ALT = "Nhập Vai Chấn Động - Thỏa Mộng Game Mơ";

interface HeroSectionProps {
  name: "hero" | "news-banner";
}

export function HeroSection({ name }: HeroSectionProps) {
  const isHomePage = name === "hero";
  const config = useSiteConfig();
  const openVideo = useVideoModal();
  const sloganRef = useRef<HTMLDivElement | null>(null);
  const isSloganVisible = useInView(sloganRef);

  const handlePlayIntro = () => {
    openVideo(
      isHomePage ? (config?.introYoutubeId ?? "") : STATIC_LINKS.newsPageIntroYoutubeId,
    );
  };

  return (
    <section
      id={`section-${name}`}
      data-section={name}
      className="relative block h-1150 overflow-hidden mb:h-1187"
    >
      {/* ===== Layer: particles ===== */}
      <ParticlesBackground />

      <div className="relative z-2 pt-60 pl-26 mb:pt-947 mb:pl-0">
        {/* ===== Layer: hero-top (các số đo lẻ giữ nguyên vw của bản gốc) ===== */}
        <div className="w-[13.6666666667vw] mb:absolute mb:top-[20.34375vw] mb:left-[2.5625vw] mb:w-[24.90625vw]">
          <Link
            href={isHomePage ? HOME_PATH : "#"}
            className={`block h-full w-full ${HERO_LINK_HOVER_CLASS}`}
          >
            <img src={`${COMMON_DIR}/logo-game.png`} alt="logo game" className={IMAGE_CLASS} />
          </Link>
        </div>

        {isHomePage && (
          <div className="absolute top-[10.041667vw] left-[3.5625vw] h-[5.729167vw] w-[7.802083vw] mb:top-[114.041667vw] mb:left-[0.5625vw] mb:w-[15.802083vw]">
            <a href={STATIC_LINKS.landing} className={HERO_LINK_HOVER_CLASS}>
              <img src={`${COMMON_DIR}/badge-age-18.jpg`} alt="logo 18" className={IMAGE_CLASS} />
            </a>
          </div>
        )}

        <div className="absolute top-80 left-[13.6666666667vw] h-[3.75vw] w-[8.1145833333vw] mb:top-[31.041667vw] mb:left-[5.697917vw] mb:w-[14.802083vw]">
          <a href="#" className={`block h-full w-full ${HERO_LINK_HOVER_CLASS}`}>
            <img
              src={`${COMMON_DIR}/logo-vplay-secondary.png`}
              alt="logo vplay"
              className={IMAGE_CLASS}
            />
          </a>
        </div>

        {/* ===== Layer: hero-title ===== */}
        <div
          ref={sloganRef}
          data-block="hero-title"
          className="absolute top-445 left-1/2 [transform:translate(-50%)] mb:top-910"
        >
          <div
            className={`w-1268 mb:w-[100vw] mb:animate-show-slogan ${
              isSloganVisible ? "animate-show-slogan" : ""
            }`}
          >
            <img
              src={`${COMMON_DIR}/text-slogan.png`}
              alt={SLOGAN_ALT}
              className={`${IMAGE_CLASS} mb:hidden`}
            />
            <img
              src={`${COMMON_DIR}/text-slogan--mb.png`}
              alt={SLOGAN_ALT}
              className={`${IMAGE_CLASS} hidden mb:block`}
            />
          </div>

          <button
            type="button"
            title="Xem video"
            onClick={handlePlayIntro}
            className={`absolute top-70 left-[47%] w-190 cursor-pointer [transform:translate(-50%)] mb:top-[calc(var(--spacing)*-473)] mb:left-1/2 mb:w-160 mb:animate-scale-play ${HERO_LINK_HOVER_CLASS} ${
              isSloganVisible ? "animate-scale-play" : ""
            }`}
          >
            <img src={`${COMMON_DIR}/icon-play.png`} alt="icon play" className={IMAGE_CLASS} />
          </button>
        </div>
      </div>
    </section>
  );
}
