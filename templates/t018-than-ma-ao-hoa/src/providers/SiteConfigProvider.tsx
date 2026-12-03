"use client";

import { createContext, type ReactNode, useContext } from "react";

import { useAsyncData } from "@/hooks/useAsyncData";
import { apiImageAttrs, type ApiMarkerAttrs } from "@/lib/api-marker";
import { toSafeUrl } from "@/lib/urls";
import { getSdk } from "@/lib/sdk-client";
import type { SiteConfig } from "@/lib/vtvlive-sdk/index";

/**
 * SITE CONFIG PROVIDER — nạp cấu hình site MỘT LẦN (sdk.site.getConfig())
 * và chia sẻ cho mọi component.
 *
 * Bản gốc: phần `siteConfig` của `AuthProvider` (`useApp().siteConfig`).
 * Phần đăng nhập và popup của `AuthProvider` chỉ phục vụ landing nên đã bỏ.
 * Component đọc link bằng `<SiteLink linkKey="fbPageLink">` hoặc ảnh bằng `useSiteImage`.
 *
 * Giá trị là `null` khi đang nạp hoặc nạp lỗi => link là chuỗi rỗng,
 * ảnh dùng ảnh mặc định (giống bản gốc).
 */
const SiteConfigContext = createContext<SiteConfig | null>(null);

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const { data } = useAsyncData("site-config", () => getSdk().site.getConfig());
  return <SiteConfigContext value={data}>{children}</SiteConfigContext>;
}

/** Cấu hình site từ API; `null` nếu chưa có. */
export function useSiteConfig(): SiteConfig | null {
  return useContext(SiteConfigContext);
}

/**
 * Ảnh lấy từ config (QR, icon game) với ảnh mặc định local khi chưa có.
 */
export function useSiteImage(key: "qrcodeImgLink" | "siteLogoUrl", fallback: string): string {
  const config = useSiteConfig();
  return toSafeUrl(config?.[key]) || fallback;
}

/**
 * Như `useSiteImage` nhưng trả luôn marker: ảnh từ API mang `data-api-source="hub:config"`,
 * ảnh mặc định (khi API trống/lỗi) mang `data-api-fallback`. Dùng `<img {...props} />`.
 */
export function useSiteImageProps(
  key: "qrcodeImgLink" | "siteLogoUrl",
  fallback: string,
): { src: string } & ApiMarkerAttrs {
  const config = useSiteConfig();
  const fromApi = toSafeUrl(config?.[key]);
  return { src: fromApi || fallback, ...apiImageAttrs("hub:config", Boolean(fromApi)) };
}
