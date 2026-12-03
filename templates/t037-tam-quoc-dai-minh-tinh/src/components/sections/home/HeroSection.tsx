"use client";

import { Fragment } from "react";

import { ShineImage } from "@/components/ui/ShineImage";
import { SiteLink, type SiteLinkKey } from "@/components/ui/SiteLink";
import { useMediaQuery } from "@/hooks/useViewport";

/**
 * SECTION/HOME/HeroSection — màn hình đầu tiên với video nền (bản gốc: `components/home/Banner.tsx`).
 * Dùng ở trang chủ (section `hero`) và, qua NewsBannerSection, ở đầu trang tin (section `news-banner`).
 *
 * Layer / block (từ dưới lên):
 *   1. hero-video    : video nền tự phát (bản desktop từ 1024px, bản mobile bên dưới);
 *                      người dùng bật "giảm chuyển động" thì thay bằng ảnh tĩnh.
 *   2. logo 18+, logo Vplay, logo game (chỉ từ 1024px)
 *   3. hero-title    : ảnh tiêu đề phập phồng
 *   4. hero-download : thanh 4 nút ở đáy (chỉ từ 1024px): App Store, Google Play, Chơi ngay, Nạp
 *
 * Phần đăng nhập / đăng ký sớm của bản gốc chỉ thuộc trang landing nên không port.
 */

const HERO_DIR = "/assets/images/home/hero";
const COMMON_DIR = "/assets/images/common";

const MEDIA_CLASS = "h-full w-full object-cover";

interface DownloadButton {
  linkKey: SiteLinkKey;
  image: string;
  alt: string;
}

const DOWNLOAD_BUTTONS: DownloadButton[] = [
  { linkKey: "downloadIosLink", image: "btn-appstore.webp", alt: "download-appstore" },
  { linkKey: "downloadAndroidLink", image: "btn-googleplay.webp", alt: "download-android" },
  { linkKey: "linkChoiNgay", image: "btn-play-now.webp", alt: "choi-ngay" },
  { linkKey: "pagePaymentUrl", image: "btn-payment.webp", alt: "nap" },
];

interface HeroSectionProps {
  /** Tên section: "hero" ở trang chủ, "news-banner" ở đầu các trang tin. */
  name?: "hero" | "news-banner";
}

export function HeroSection({ name = "hero" }: HeroSectionProps) {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const poster = isDesktop ? `${HERO_DIR}/bg-hero.jpg` : `${HERO_DIR}/bg-hero--mb.jpg`;
  const video = isDesktop
    ? "/assets/videos/hero-intro--pc.mp4"
    : "/assets/videos/hero-intro--mb.mp4";

  return (
    <section
      id={`section-${name}`}
      data-section={name}
      className="relative overflow-hidden hero-full:min-h-screen"
    >
      {/* ===== Block: hero-video ===== */}
      {prefersReducedMotion ? (
        <img
          src={poster}
          className={MEDIA_CLASS}
          alt={isDesktop ? "banner_pc" : "banner_mb"}
          fetchPriority="high"
        />
      ) : (
        <video
          // key đổi theo thiết bị để trình duyệt nạp lại đúng file video.
          key={isDesktop ? "pc" : "mb"}
          data-block="hero-video"
          className={MEDIA_CLASS}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        >
          <source src={video} type="video/mp4" />
        </video>
      )}

      {/* Nhãn giới hạn độ tuổi */}
      <img
        src={`${COMMON_DIR}/badge-age-18.webp`}
        alt="logo-18"
        className="absolute top-0 left-0 hidden origin-top-left hero-full:block"
      />

      {/* Logo nhà phát hành */}
      <img
        src={`${COMMON_DIR}/logo-vplay.webp`}
        alt="logo-vplay"
        className="absolute top-[1%] right-[13.5%] hidden origin-top-right hero-full:block"
      />

      {/* Logo game (có vệt sáng) */}
      <div className="absolute top-[1%] left-[12%] hidden origin-top-left hero-full:block">
        <ShineImage src={`${COMMON_DIR}/logo-game.webp`} className="w-full" alt="logo" />
      </div>

      {/* ===== Block: hero-title =====
          Canh giữa bằng margin auto (không dùng translate) để không xung đột với
          animation transform trên Safari, đúng như ghi chú của bản gốc. */}
      <picture
        data-block="hero-title"
        className="animate-scale-pulse absolute right-0 bottom-[10%] left-0 mx-auto w-[90%] hero-full:bottom-[25%] hero-full:w-1/2"
      >
        <source media="(max-width: 768px)" srcSet={`${HERO_DIR}/title-hero--mb.webp`} />
        <source media="(min-width: 769px)" srcSet={`${HERO_DIR}/title-hero.webp`} />
        <img
          src={`${HERO_DIR}/title-hero.webp`}
          className="w-full object-contain"
          alt="banner"
        />
      </picture>

      {/* ===== Block: hero-download ===== */}
      <div
        data-block="hero-download"
        className="absolute bottom-0 left-0 hidden h-115 w-full overflow-hidden hero-full:block"
      >
        <img
          src={`${HERO_DIR}/bg-download-bar.webp`}
          alt="bottom-banner-frame"
          className="absolute bottom-0 left-0 h-full w-full object-cover"
        />

        <div className="absolute inset-x-0 bottom-0 flex h-full w-full items-center justify-center">
          {DOWNLOAD_BUTTONS.map((button, index) => (
            <Fragment key={button.alt}>
              {index > 0 && (
                <img
                  src={`${HERO_DIR}/line-divider.webp`}
                  alt="divider"
                  className="mx-40 h-full w-auto object-contain"
                />
              )}
              <SiteLink
                linkKey={button.linkKey}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center bg-transparent p-0 transition-transform duration-200 hover:scale-110"
              >
                <img
                  src={`${HERO_DIR}/${button.image}`}
                  alt={button.alt}
                  className="h-full w-auto object-contain"
                />
              </SiteLink>
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
