"use client";

import { SiteLink } from "@/components/ui/SiteLink";
import { SITE } from "@/config/site.config";
import { apiImageAttrs } from "@/lib/api-marker";
import { getDeviceOs } from "@/lib/device";
import { toSafeUrl } from "@/lib/urls";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

import { MOBILE_MEDIA, type SectionProps } from "../section-props";

/**
 * SECTION/HOME/HeroSection — màn hình đầu tiên (bản gốc: `Banner-page.tsx`, id "banner").
 * Dùng ở trang chủ (section `hero`) và, qua NewsBannerSection, ở đầu các trang tin
 * (section `news-banner`).
 *
 * Layer / block:
 *   - Ảnh nền (quyết định chiều cao section): 1920x1080 desktop, ảnh dọc ở mobile.
 *   - Logo game giữa màn hình (chỉ desktop), nhãn 18+ ở góc.
 *   - hero-title   : ảnh slogan + nút Play mở video trailer (desktop).
 *   - hero-actions : (mobile) nút Tải theo hệ điều hành + nút Play.
 *   - hero-download: (desktop) khung tải game — QR, App Store, Google Play,
 *                    Chơi ngay, Nạp tiền, APK. Link lấy từ API config.
 */

const ASSET_DIR = "/assets/images/home/hero";
/** Ảnh QR mặc định khi API config chưa có `qrcodeImgLink`. */
const FALLBACK_QRCODE = `${ASSET_DIR}/img-qrcode.png`;

interface HeroSectionProps extends SectionProps {
  /** Tên section: "hero" ở trang chủ, "news-banner" ở đầu các trang tin. */
  name?: "hero" | "news-banner";
  /** Bấm nút Play: mở popup video trailer. */
  onPlayTrailer: () => void;
}

export function HeroSection({ name = "hero", sectionRef, onPlayTrailer }: HeroSectionProps) {
  const config = useSiteConfig();

  /** Mobile: mở link tải đúng với hệ điều hành của thiết bị. */
  const handleDownloadClick = () => {
    const deviceOs = getDeviceOs();
    const downloadUrl =
      deviceOs === "ADR"
        ? config?.downloadAndroidLink
        : deviceOs === "IOS"
          ? config?.downloadIosLink
          : config?.downloadPcLink;
    const safeUrl = toSafeUrl(downloadUrl);
    if (safeUrl === "#") {
      window.alert("coming soon");
      return;
    }
    window.open(safeUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section id={`section-${name}`} ref={sectionRef} data-section={name}>
      <div className="relative">
        {/* Ảnh nền */}
        <picture>
          <source media={MOBILE_MEDIA} srcSet={`${ASSET_DIR}/bg-hero--mb.png`} />
          <img className="object-contain" src={`${ASSET_DIR}/bg-hero.png`} alt="" />
        </picture>

        {/* Logo game (desktop) */}
        <img
          className="hidden pc:block absolute top-350 transform -translate-x-1/2 left-1/2"
          src={`${ASSET_DIR}/logo-hero.png`}
          alt={SITE.name}
        />

        {/* Nhãn giới hạn độ tuổi */}
        <picture className="absolute min-[768px]:top-120 top-[15%] left-20 pc:left-auto pc:right-20">
          <img src={`${ASSET_DIR}/badge-age-18.png`} alt="18+" />
        </picture>

        <div className="absolute pc:bottom-[15%] bottom-[10%] left-1/2 transform -translate-x-1/2 w-full">
          {/* ===== Block: hero-title ===== */}
          <div
            data-block="hero-title"
            className="flex items-center justify-center relative top-55 "
          >
            <picture>
              <source media={MOBILE_MEDIA} srcSet={`${ASSET_DIR}/title-hero--mb.png`} />
              <img className="object-contain" src={`${ASSET_DIR}/title-hero.png`} alt="" />
            </picture>
            <div className="absolute right-1/4 top-1/12 transform -translate-y-1/2">
              <img
                className="pc:block hidden object-contain relative animate-pulse-glow cursor-pointer"
                src={`${ASSET_DIR}/btn-play-trailer.png`}
                alt="Xem trailer"
                onClick={onPlayTrailer}
              />
            </div>
          </div>

          {/* ===== Block: hero-actions (mobile) ===== */}
          <div
            data-block="hero-actions"
            className="flex justify-center pc:hidden relative top-30 left-45 animate-pulse-glow"
          >
            <img
              className="object-contain cursor-pointer"
              src={`${ASSET_DIR}/btn-download--mb.png`}
              alt="Tải game"
              onClick={handleDownloadClick}
            />
            <img
              className="object-contain cursor-pointer"
              src={`${ASSET_DIR}/btn-play-trailer--mb.png`}
              alt="Xem trailer"
              onClick={onPlayTrailer}
            />
          </div>

          {/* ===== Block: hero-download (desktop) ===== */}
          <div
            data-block="hero-download"
            className="pc:items-center pc:justify-center hidden pc:flex"
          >
            <div className="relative">
              <img className="object-contain" src={`${ASSET_DIR}/frame-download.png`} alt="" />
              <div className="absolute top-48 left-78 flex items-center gap-16">
                <img
                  className="object-contain flex-none basis-148 h-148 w-148"
                  {...apiImageAttrs("hub:config", Boolean(config?.qrcodeImgLink))}
                  src={config?.qrcodeImgLink ? toSafeUrl(config.qrcodeImgLink) : FALLBACK_QRCODE}
                  alt="QR tải game"
                />
                <div className="flex flex-1 items-center gap-16">
                  <div>
                    <SiteLink linkKey="downloadIosLink">
                      <img
                        className="object-contain"
                        src={`${ASSET_DIR}/btn-appstore.png`}
                        alt="App Store"
                      />
                    </SiteLink>
                    <SiteLink linkKey="downloadAndroidLink">
                      <img
                        className="object-contain mt-9"
                        src={`${ASSET_DIR}/btn-googleplay.png`}
                        alt="Google Play"
                      />
                    </SiteLink>
                  </div>
                  <SiteLink href={SITE.playGameUrl}>
                    <img
                      className="object-contain"
                      src={`${ASSET_DIR}/btn-play-now.png`}
                      alt="Chơi ngay"
                    />
                  </SiteLink>
                  <div>
                    <SiteLink linkKey="pagePaymentUrl">
                      <img
                        className="object-contain"
                        src={`${ASSET_DIR}/btn-payment.png`}
                        alt="Nạp tiền"
                      />
                    </SiteLink>
                    <SiteLink linkKey="downloadApkLink">
                      <img
                        className="object-contain mt-9"
                        src={`${ASSET_DIR}/btn-apk.png`}
                        alt="Tải APK"
                      />
                    </SiteLink>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
