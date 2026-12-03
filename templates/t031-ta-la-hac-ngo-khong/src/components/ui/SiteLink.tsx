"use client";

import type { ComponentProps } from "react";

import { toSafeUrl } from "@/lib/urls";
import type { SiteConfig } from "@/lib/vtvlive-sdk/index";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * Các khoá link lấy từ API config = mọi trường kiểu chuỗi của SiteConfig
 * (fbPageLink, fbGroupLink, tiktokLink, pagePaymentUrl, pageGiftcodeUrl, pageEventUrl,
 * pageSupportUrl, linkH5, webDomain, downloadIosLink, downloadAndroidLink,
 * downloadApkLink, linkHeaderHomepage...). Bảng đối chiếu với bản gốc: docs/NAMING.md.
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
