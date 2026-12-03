"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

import { VideoModal } from "@/components/layout/VideoModal";
import { SiteLink } from "@/components/ui/SiteLink";
import { SectionShell } from "@/components/ui/SectionShell";
import { HERO_SOCIAL_BUTTONS } from "@/content/navigation";
import { HOME_PATH, toSafeUrl } from "@/lib/urls";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * SECTION/HOME/HeroSection — banner đầu trang (trang tin dùng lại qua NewsBannerSection)
 * (bản gốc: `Views/Shared/_TopBanner.cshtml`, section `#page1`).
 *
 * `name`: "hero" ở trang chủ, "news-banner" khi NewsBannerSection dùng lại làm banner trang tin
 * (ghi ra `data-section` và id `section-{name}`).
 *
 * Block hero-top:
 *   - logo game, nhãn 18+, logo Vplay
 *   - hàng 5 nút mạng xã hội (chỉ desktop): Trang chủ, Nạp, Fanpage, TikTok, Cộng đồng
 *   - nút xem trailer (phập phồng) -> mở VideoModal
 *   - ảnh slogan: "bay vào" mỗi khi section vào khung nhìn
 *
 * Khác bản gốc: VideoModal có ở mọi trang (bản gốc chỉ có ở trang chủ nên nút
 * trailer ở trang tin bấm không ra gì), ảnh nút trailer dùng đường dẫn tuyệt đối.
 */

const COMMON_DIR = "/assets/images/common";
const HERO_DIR = "/assets/images/home/hero";

const IMAGE_CLASS = "block h-auto w-full";
const SOCIAL_LINK_CLASS = "block w-109";

interface HeroSectionProps {
  /** Tên section: ghi ra `data-section` và id `section-{name}`. */
  name?: "hero" | "news-banner";
  /** true ở trang chủ: nút "Trang chủ" trỏ "#"; trang khác trỏ về `webDomain` trong config. */
  isHomePage?: boolean;
}

export function HeroSection({ name = "hero", isHomePage = false }: HeroSectionProps) {
  const config = useSiteConfig();
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const closeVideo = useCallback(() => setIsVideoOpen(false), []);

  const homeHref = isHomePage ? "#" : toSafeUrl(config?.webDomain || "/");

  return (
    <>
      <SectionShell
        name={name}
        id={`section-${name}`}
        backgroundPc={`${HERO_DIR}/bg-hero.webp`}
        backgroundMobile={`${HERO_DIR}/bg-hero--mb.webp`}
        innerClassName="pt-27 mb:pt-130"
      >
        <div data-block="hero-top" className="relative z-2">
          {/* Logo game */}
          <div className="ml-403 block w-304 mb:mx-auto mb:w-300">
            <Link href={HOME_PATH} title="Hắc Ngộ Không">
              <img
                src={`${COMMON_DIR}/logo-game.webp`}
                alt="Ta Là Hắc Ngộ Không"
                className={IMAGE_CLASS}
              />
            </Link>
          </div>

          {/* Nhãn giới hạn độ tuổi (ảnh riêng cho desktop / mobile) */}
          <div className="absolute top-0 left-25 w-[7.9375vw] mb:top-25 mb:right-20 mb:left-auto mb:w-155">
            <img
              src={`${COMMON_DIR}/badge-age-18.webp`}
              alt="18+"
              className={`${IMAGE_CLASS} mb:hidden`}
            />
            <img
              src={`${COMMON_DIR}/badge-age-18--mb.webp`}
              alt="18+"
              className="hidden h-auto w-full mb:block"
            />
          </div>

          {/* Logo nhà phát hành */}
          <div className="absolute top-0 right-25 w-190 mb:top-[12.765625vw] mb:right-30 mb:w-130">
            <img src={`${COMMON_DIR}/logo-vplay.webp`} alt="Vplay" className={IMAGE_CLASS} />
          </div>

          {/* Hàng nút mạng xã hội (chỉ desktop) */}
          <div
            data-element="hero-socials"
            className="absolute -top-20 left-986 z-10 flex gap-5 mb:hidden"
          >
            <a href={homeHref} className={SOCIAL_LINK_CLASS}>
              <img
                src={`${HERO_DIR}/btn-social-home.webp`}
                alt="Home page"
                className={IMAGE_CLASS}
              />
            </a>
            {HERO_SOCIAL_BUTTONS.map((button) => (
              <SiteLink
                key={button.image}
                linkKey={button.linkKey}
                target="_blank"
                rel="noopener noreferrer"
                className={SOCIAL_LINK_CLASS}
              >
                <img
                  src={`${HERO_DIR}/${button.image}.webp`}
                  alt={button.alt}
                  className={IMAGE_CLASS}
                />
              </SiteLink>
            ))}
          </div>

          {/* Nút xem trailer: canh giữa ngang, phập phồng liên tục */}
          <button
            type="button"
            aria-label="Xem trailer"
            data-element="play-video-button"
            onClick={() => setIsVideoOpen(true)}
            className="absolute top-[26vw] left-1/2 z-2 block w-300 animate-pulse-center cursor-pointer transition-all duration-300 hover:brightness-110 mb:top-[77.5703125vw] mb:w-346"
          >
            <img src={`${HERO_DIR}/btn-play-video.webp`} alt="" className={IMAGE_CLASS} />
          </button>

          {/* Ảnh slogan: ẩn sẵn, bay vào khi section trong khung nhìn */}
          <div
            data-block="hero-title"
            className="mx-auto mt-[22.4791666667vw] w-1034 opacity-0 group-data-[in-view=true]/section:animate-fly-in mb:mt-770 mb:w-full"
          >
            <img
              src={`${COMMON_DIR}/text-slogan.webp`}
              alt="Hữu duyên gặp gỡ - Xưng bá võ lâm"
              className={IMAGE_CLASS}
            />
          </div>
        </div>
      </SectionShell>

      <VideoModal
        isOpen={isVideoOpen}
        videoUrl={
          config?.introYoutubeEmbedLink ? toSafeUrl(config.introYoutubeEmbedLink) : ""
        }
        onClose={closeVideo}
      />
    </>
  );
}
