"use client";

import { useEffect } from "react";

import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * LAYOUT/HomeMetaSync — cập nhật title và meta description của trang chủ theo
 * API config (bản gốc: 2 dòng đầu của `buildSiteConfig()` trong Index.cshtml).
 * Không render gì.
 */
export function HomeMetaSync() {
  const config = useSiteConfig();

  useEffect(() => {
    if (!config) return;
    if (config.homeMetaTitle) document.title = config.homeMetaTitle;
    if (config.homeMetaDesc) {
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute("content", config.homeMetaDesc);
    }
  }, [config]);

  return null;
}
