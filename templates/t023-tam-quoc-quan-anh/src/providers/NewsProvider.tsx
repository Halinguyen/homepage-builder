"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";

import { useAsyncData } from "@/hooks/useAsyncData";
import { getSdk } from "@/lib/sdk-client";
import type { Category, Slide } from "@/lib/vtvlive-sdk/index";

/**
 * NEWS PROVIDER — dữ liệu tin tức dùng chung cho trang chủ và trang /tin-tuc.
 * Thay cho Redux store `storeApp` của bản gốc (categories, slideNews, activeTab).
 *
 * Nạp một lần khi vào site:
 *   - sdk.news.getHomeCategories() -> danh sách tab chuyên mục
 *   - sdk.slides.getSlides()       -> slide banner của section Tin Tức
 * Tab đang chọn (`activeTab` = slug chuyên mục) được giữ khi chuyển giữa trang chủ
 * và trang /tin-tuc. Mặc định là chuyên mục đầu tiên.
 */
interface NewsContextValue {
  categories: Category[];
  slides: Slide[];
  /** Slug chuyên mục đang chọn; "" khi chưa nạp xong chuyên mục. */
  activeTab: string;
  setActiveTab: (slug: string) => void;
  /** Chuyên mục ứng với `activeTab`. */
  activeCategory: Category | undefined;
}

const NewsContext = createContext<NewsContextValue | null>(null);

export function NewsProvider({ children }: { children: ReactNode }) {
  const [selectedTab, setSelectedTab] = useState<string | null>(null);

  const { data: categoriesData } = useAsyncData("home-categories", () =>
    getSdk().news.getHomeCategories(),
  );
  const { data: slidesData } = useAsyncData("slides", () =>
    getSdk().slides.getSlides(),
  );

  const value = useMemo<NewsContextValue>(() => {
    const categories = categoriesData ?? [];
    const activeTab = selectedTab ?? categories[0]?.slug ?? "";
    return {
      categories,
      slides: slidesData ?? [],
      activeTab,
      setActiveTab: setSelectedTab,
      activeCategory: categories.find((item) => item.slug === activeTab),
    };
  }, [categoriesData, slidesData, selectedTab]);

  return <NewsContext value={value}>{children}</NewsContext>;
}

/** Dữ liệu tin tức dùng chung; phải gọi bên trong <NewsProvider>. */
export function useNews(): NewsContextValue {
  const context = useContext(NewsContext);
  if (!context) throw new Error("useNews phải được dùng bên trong <NewsProvider>");
  return context;
}
