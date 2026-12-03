"use client";

import { useEffect } from "react";

import { useSiteConfig } from "@/providers/SiteConfigProvider";

/**
 * LAYOUT/HomeMetaSync — cập nhật meta description và keywords của trang chủ theo
 * API config (bản gốc render sẵn `home_meta_desc`, `home_meta_keywords` ở server).
 * Title giữ cố định như bản gốc. Không render gì.
 */
export function HomeMetaSync() {
  const config = useSiteConfig();

  useEffect(() => {
    if (!config) return;
    const setMeta = (name: string, content: string) => {
      if (!content) return;
      let meta = document.querySelector(`meta[name="${name}"]`);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", name);
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", content);
    };
    setMeta("description", config.homeMetaDesc);
    setMeta("keywords", config.homeMetaKeywords);
  }, [config]);

  return null;
}
