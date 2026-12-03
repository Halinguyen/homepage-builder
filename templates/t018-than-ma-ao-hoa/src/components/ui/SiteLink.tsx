"use client";

import type { ComponentProps } from "react";

import type { SiteConfig } from "@/lib/vtvlive-sdk/index";
import { toSafeUrl } from "@/lib/urls";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * Các khoá link lấy từ API config (trường gốc trong JSON ở cột phải):
 *   fbPageLink          fb_page_link           Fanpage
 *   fbGroupLink         fb_group_link          Group cộng đồng
 *   pageEventUrl        page_event_url         Sự kiện
 *   pageSupportUrl      page_support_url       Hỗ trợ
 *   pagePaymentUrl      page_payment_url       Nạp tiền
 *   downloadIosLink     download_ios_link      App Store
 *   downloadAndroidLink download_android_link  Google Play
 *   downloadApkLink     download_apk_link      File APK
 *   linkOnlineMobile    link_online_mobile     Tải nhanh (OneLink) ở header mobile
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
 * Khi config chưa nạp xong hoặc không có giá trị, href là "" (giống bản gốc).
 * URL có scheme không an toàn (javascript:, data:...) cũng bị thay bằng "".
 */
export function SiteLink({ linkKey, children, ...anchorProps }: SiteLinkProps) {
  const config = useSiteConfig();
  return (
    <a href={toSafeUrl(config?.[linkKey])} {...anchorProps}>
      {children}
    </a>
  );
}
