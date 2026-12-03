"use client";

import type { ComponentProps } from "react";

import { toSafeUrl } from "@/lib/urls";
import type { SiteConfig } from "@/lib/vtvlive-sdk/index";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * Các khoá link lấy từ API config (xem SiteConfig trong src/lib/vtvlive-sdk/types.ts):
 *   fbPageLink          Fanpage
 *   fbGroupLink         Group cộng đồng
 *   pageSupportUrl      CSKH / Hỗ trợ
 *   downloadIosLink     Tải iOS
 *   downloadAndroidLink Tải Android
 *   downloadApkLink     Tải file APK
 *   downloadPcLink      Tải bản PC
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
