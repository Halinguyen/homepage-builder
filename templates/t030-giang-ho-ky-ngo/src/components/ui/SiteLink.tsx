"use client";

import type { ComponentProps } from "react";

import { toSafeUrl } from "@/lib/urls";
import type { SiteConfig } from "@/lib/vtvlive-sdk/index";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * Các khoá link lấy từ API config. Ánh xạ với class của bản gốc:
 *   fbPageLink          .btnFanpage         Fanpage
 *   fbGroupLink         .btnGroup           Group cộng đồng
 *   pagePaymentUrl      .btnNapThe          Nạp thẻ
 *   pageGiftcodeUrl     .btnGifcode         Giftcode
 *   pageEventUrl        .btnEvent           Sự kiện
 *   pageSupportUrl      .btnCskh            CSKH / Hỗ trợ
 *   linkPlayGame        .btnPlaynow         Chơi ngay
 *   downloadIosLink     .btnDownloadIos     App Store
 *   downloadAndroidLink .btnDownloadAndroid Google Play
 *   downloadApkLink     .btnDownloadApk     File APK
 */
export type SiteLinkKey = {
  [Key in keyof SiteConfig]: SiteConfig[Key] extends string ? Key : never;
}[keyof SiteConfig];

interface SiteLinkProps extends Omit<ComponentProps<"a">, "href"> {
  /** Trường trong API config chứa URL đích. */
  linkKey: SiteLinkKey;
}

/**
 * UI/SiteLink — thẻ <a> có href lấy từ API config.
 * Khi config chưa nạp xong hoặc không có giá trị, href là "#" (giống bản gốc).
 * URL có scheme không an toàn (javascript:, data:...) cũng bị thay bằng "#".
 */
export function SiteLink({ linkKey, children, ...anchorProps }: SiteLinkProps) {
  const config = useSiteConfig();
  return (
    <a href={toSafeUrl(config?.[linkKey])} {...anchorProps}>
      {children}
    </a>
  );
}
