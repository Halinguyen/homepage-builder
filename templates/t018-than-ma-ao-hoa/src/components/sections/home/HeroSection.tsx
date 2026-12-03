"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { VideoModal } from "@/components/layout/VideoModal";
import { SiteLink } from "@/components/ui/SiteLink";
import { SITE } from "@/config/site.config";
import { HOME_PATH, RANKING_PATH } from "@/lib/urls";
import { useSiteImageProps } from "@/providers/SiteConfigProvider";

/**
 * SECTION/HOME/HeroSection — banner đầu trang (bản gốc: `Banner`).
 * Dùng ở MỌI trang: trang chủ, bảng xếp hạng (section `hero`) và, qua NewsBannerSection,
 * trang danh sách tin / chi tiết tin (section `news-banner`).
 *
 * Block hero-video (lớp nền): desktop là video tự phát, mobile là ảnh tĩnh; chính nền này quyết
 * định chiều cao section. Các element còn lại định vị tuyệt đối phủ lên trên:
 *   - logo-large   : logo game góc trái trên, CHỈ ở trang con
 *   - logo-small   : logo game nhỏ, CHỈ ở trang chủ
 *   - logo-vplay   : logo nhà phát hành (desktop)
 *   - btn-video    : nút mở popup trailer
 *   - btn-ranking  : nút sang trang bảng xếp hạng (mép trái)
 *   - badge-age    : nhãn 18+ (góc phải trên)
 *   - hero-download: khung dưới cùng gồm icon game + nút App Store / Google Play
 */

const COMMON_DIR = "/assets/images/common";
const FALLBACK_ICON_APP = `${COMMON_DIR}/icon-app.png`;
const HERO_DIR = "/assets/images/home/hero";

const PICTURE_IMAGE_CLASS = "w-full object-contain";

/** Ảnh có bản riêng cho mobile (<= 768px) và desktop. */
function ResponsiveImage({
  desktop,
  mobile,
  className = PICTURE_IMAGE_CLASS,
  pictureClassName,
  alt = SITE.name,
}: {
  desktop: string;
  mobile: string;
  className?: string;
  pictureClassName?: string;
  alt?: string;
}) {
  return (
    <picture className={pictureClassName}>
      <source media="(max-width: 768px)" srcSet={mobile} />
      <source media="(min-width: 769px)" srcSet={desktop} />
      <img className={className} src={desktop} alt={alt} />
    </picture>
  );
}

interface HeroSectionProps {
  /** Tên section: "hero" ở trang chủ / bảng xếp hạng, "news-banner" ở đầu các trang tin. */
  name?: "hero" | "news-banner";
}

export function HeroSection({ name = "hero" }: HeroSectionProps) {
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const pathname = usePathname();
  const iconApp = useSiteImageProps("siteLogoUrl", FALLBACK_ICON_APP);
  const isHome = pathname === HOME_PATH;

  return (
    <>
      <section
        id={`section-${name}`}
        data-section={name}
        data-pager
        className="w-full relative"
      >
        {/* ===== Block: hero-video (lớp nền) ===== */}
        <div data-block="hero-video">
          <img
            className="w-full object-contain block pc:hidden"
            src={`${HERO_DIR}/bg-hero--mb.jpg`}
            alt={SITE.name}
          />
          <video
            autoPlay
            muted
            loop
            playsInline
            tabIndex={0}
            className="w-full hidden pc:block outline-none pc:object-center origin-top pc:origin-center object-cover"
          >
            <source src="/assets/videos/hero-banner--pc.mp4" type="video/mp4" />
          </video>
        </div>

        {/* ===== Element: logo-large (chỉ trang con) ===== */}
        <a
          href={HOME_PATH}
          className={`absolute left-1/2 -translate-x-1/2 top-4 pc:left-[7%] pc:top-80 ${isHome ? "hidden" : ""}`}
        >
          <h1 title={SITE.name} className="relative">
            <ResponsiveImage
              pictureClassName="max-w-196"
              desktop={`${COMMON_DIR}/logo-game.png`}
              mobile={`${COMMON_DIR}/logo-game-small--mb.png`}
              alt={`${SITE.name} - Game`}
            />
          </h1>
        </a>

        {/* ===== Element: logo-vplay (desktop) ===== */}
        <div
          className={`absolute pc:block hidden ${isHome ? "right-[16.5%] top-80 w-max" : "top-4"}`}
        >
          <img
            className="object-contain w-192 h-81"
            src={`${COMMON_DIR}/logo-vplay-primary.png`}
            alt="Vplay"
          />
        </div>

        {/* ===== Element: logo-small (chỉ trang chủ) ===== */}
        <a
          href={HOME_PATH}
          className={`absolute ${isHome ? "left-[16.5%] top-24 w-max" : "hidden"}`}
        >
          <h1 title={SITE.name} className="relative">
            <ResponsiveImage
              pictureClassName="max-w-165"
              desktop={`${COMMON_DIR}/logo-game-small.png`}
              mobile={`${COMMON_DIR}/logo-game-small--mb.png`}
              alt={`${SITE.name} - Game`}
            />
          </h1>
        </a>

        {/* ===== Element: btn-video ===== */}
        <div className="absolute bottom-[21%] right-1/2 translate-x-1/2 pc:translate-x-0 pc:bottom-[20%] pc:right-[18.5%]">
          <button type="button" aria-label="Xem trailer" onClick={() => setIsTrailerOpen(true)}>
            <ResponsiveImage
              desktop={`${HERO_DIR}/btn-video.png`}
              mobile={`${HERO_DIR}/btn-video--mb.png`}
              alt="Xem trailer"
            />
          </button>
        </div>

        {/* ===== Element: btn-ranking (treo giữa hai chấm trang trí) ===== */}
        <div className="absolute top-[32%] left-0 block">
          <div className="flex flex-col items-center pc:relative pc:left-20">
            <img
              width={15}
              height={26}
              className="object-contain aspect-[15/26]"
              src={`${HERO_DIR}/icon-dot.png`}
              alt=""
            />
            <Link href={RANKING_PATH} className="w-200">
              {/* <picture> là khối block (xem scale-layout.css), giữ lại để đúng bố cục gốc */}
              <picture>
                <img
                  width={200}
                  height={163}
                  className="w-full h-153 object-contain aspect-[200/163]"
                  src={`${HERO_DIR}/btn-ranking.png`}
                  alt="Bảng xếp hạng"
                />
              </picture>
            </Link>
            <img
              width={15}
              height={26}
              className="object-contain aspect-[15/26]"
              src={`${HERO_DIR}/icon-dot.png`}
              alt=""
            />
          </div>
        </div>

        {/* ===== Element: badge-age ===== */}
        <div className="absolute right-8 top-12 pc:top-48 pc:right-10">
          <img
            width={168}
            height={100}
            src={`${COMMON_DIR}/badge-age-18.png`}
            className="object-contain aspect-[168/100]"
            alt="18+"
          />
        </div>

        {/* ===== Block: download (khung ảnh + nội dung phủ lên) ===== */}
        <div data-block="hero-download" className="absolute bottom-40 left-0 right-0">
          <div className="flex items-center justify-center">
            <ResponsiveImage
              className="object-contain"
              desktop={`${HERO_DIR}/frame-download.png`}
              mobile={`${HERO_DIR}/frame-download--mb.png`}
            />
          </div>
          <div className="absolute top-32 left-0 right-0 pc:top-25">
            <div className="flex items-center justify-center gap-x-14">
              <img
                width={124}
                height={124}
                {...iconApp}
                className="object-contain aspect-[124/124] pc:block hidden"
                alt={SITE.name}
              />
              <img
                width={175}
                height={175}
                {...iconApp}
                className="object-contain aspect-[175/175] pc:hidden block"
                alt={SITE.name}
              />
              <div className="flex flex-col gap-y-5">
                <SiteLink
                  linkKey="downloadIosLink"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ResponsiveImage
                    className="object-contain"
                    desktop={`${HERO_DIR}/btn-appstore.png`}
                    mobile={`${HERO_DIR}/btn-appstore--mb.png`}
                    alt="App Store"
                  />
                </SiteLink>
                <SiteLink
                  linkKey="downloadAndroidLink"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ResponsiveImage
                    className="object-contain"
                    desktop={`${HERO_DIR}/btn-googleplay.png`}
                    mobile={`${HERO_DIR}/btn-googleplay--mb.png`}
                    alt="Google Play"
                  />
                </SiteLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {isTrailerOpen && (
        <VideoModal src={SITE.trailerEmbedUrl} onClose={() => setIsTrailerOpen(false)} />
      )}
    </>
  );
}
