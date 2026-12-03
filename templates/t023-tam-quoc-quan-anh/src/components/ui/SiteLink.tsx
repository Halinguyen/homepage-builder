"use client";

import type { ComponentProps, MouseEvent } from "react";

import { toSafeUrl } from "@/lib/urls";
import type { SiteConfig } from "@/lib/vtvlive-sdk/index";
import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * Các khoá link lấy từ API config mà site này dùng:
 *   fbPageLink          Fanpage              fbGroupLink        Group cộng đồng
 *   linkTiktok          TikTok               pageSupportUrl     Hỗ trợ / CSKH
 *   pagePaymentUrl      Nạp tiền             downloadApkLink    File APK
 *   downloadIosLink     App Store            downloadAndroidLink Google Play
 */
export type SiteLinkKey = {
  [Key in keyof SiteConfig]: SiteConfig[Key] extends string ? Key : never;
}[keyof SiteConfig];

/** Thông báo khi link chưa được cấu hình (giữ nguyên chữ của bản gốc). */
const MISSING_LINK_MESSAGE = "coming soon";

interface SiteLinkProps extends Omit<ComponentProps<"a">, "href" | "target" | "rel"> {
  /** Trường trong API config chứa URL đích. Bỏ trống nếu truyền `href`. */
  linkKey?: SiteLinkKey;
  /** URL cố định (không lấy từ API config). */
  href?: string;
}

/**
 * UI/SiteLink — link ngoài mở ở tab mới, URL lấy từ API config (`linkKey`)
 * hoặc truyền thẳng (`href`).
 *
 * Hành vi giữ theo `handleClickLink` của bản gốc: nếu chưa có URL
 * (config chưa nạp xong hoặc CMS để trống) thì bấm vào hiện thông báo "coming soon".
 * URL có scheme không an toàn (javascript:, data:...) cũng bị coi là chưa có.
 */
export function SiteLink({ linkKey, href, onClick, children, ...anchorProps }: SiteLinkProps) {
  const config = useSiteConfig();
  const rawUrl = href ?? (linkKey ? config?.[linkKey] : undefined);
  const safeUrl = toSafeUrl(rawUrl);
  const hasUrl = safeUrl !== "#";

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (hasUrl) return;
    event.preventDefault();
    window.alert(MISSING_LINK_MESSAGE);
  };

  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      {...anchorProps}
    >
      {children}
    </a>
  );
}
