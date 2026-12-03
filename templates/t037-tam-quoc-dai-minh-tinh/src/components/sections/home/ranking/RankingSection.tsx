"use client";

import { useState } from "react";

import { SectionShell } from "@/components/ui/SectionShell";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useViewport } from "@/hooks/useViewport";
import { getSdk } from "@/lib/sdk-client";

import { RankingTableBlock } from "./RankingTableBlock";

/**
 * SECTION/HOME/RankingSection — bảng xếp hạng lực chiến (bản gốc: `components/home/Rank.tsx`,
 * "Section 3" của trang chủ).
 *
 * Block:
 *   - section-title (element): ảnh tiêu đề phập phồng
 *   - ranking-tabs : 2 nút ảnh "All Server" / "Top Cụm" (nút không chọn bị xám)
 *   - ranking-table: bảng của tab đang chọn (RankingTableBlock)
 * Desktop (> 768px) đặt tab + bảng trong khung tranh; mobile xếp dọc, dùng bộ ảnh --mb.
 *
 * Dữ liệu: sdk.ranking.getRanking({ mode: "user", scope }) — nạp lại mỗi lần đổi tab.
 *   scope "all"  -> toàn server | scope "area" -> theo cụm
 */

const ASSET_DIR = "/assets/images/home/ranking";

type RankScope = "all" | "area";

interface RankingTab {
  scope: RankScope;
  /** Tên file ảnh nút (không gồm hậu tố --mb và đuôi). */
  image: string;
  alt: string;
}

const RANKING_TABS: RankingTab[] = [
  { scope: "all", image: "btn-tab-server", alt: "All Server" },
  { scope: "area", image: "btn-tab-cluster", alt: "Top Cụm" },
];

/** Loại bảng xếp hạng: theo nhân vật. */
const RANKING_MODE = "user";

const STATUS_TEXT = {
  loading: "Dữ liệu đang được cập nhật...",
  empty: "Chưa có dữ liệu xếp hạng",
  error: "Đang có lỗi xảy ra, vui lòng thử lại sau",
} as const;

const TAB_BUTTON_CLASS =
  "flex-1 transition-all duration-300 ease-out hover:-translate-y-4";

export function RankingSection() {
  const { isDesktop } = useViewport();
  const [activeScope, setActiveScope] = useState<RankScope>("all");

  const ranking = useAsyncData(`ranking:${activeScope}`, () =>
    getSdk().ranking.getRanking({ mode: RANKING_MODE, scope: activeScope }),
  );
  const entries = ranking.data ?? [];
  const statusText =
    ranking.status === "error"
      ? STATUS_TEXT.error
      : ranking.status === "success"
        ? STATUS_TEXT.empty
        : STATUS_TEXT.loading;

  const imageSuffix = isDesktop ? "" : "--mb";
  const tabs = (
    <div data-block="ranking-tabs" className={`flex ${isDesktop ? "w-880" : "w-[90%]"}`}>
      {RANKING_TABS.map((tab) => (
        <button
          key={tab.scope}
          type="button"
          aria-pressed={activeScope === tab.scope}
          className={`${TAB_BUTTON_CLASS} ${activeScope === tab.scope ? "" : "grayscale"}`}
          onClick={() => setActiveScope(tab.scope)}
        >
          <img
            src={`${ASSET_DIR}/${tab.image}${imageSuffix}.webp`}
            alt={tab.alt}
            className="h-auto w-full"
          />
        </button>
      ))}
    </div>
  );

  return (
    <SectionShell
      name="ranking"
      backgroundPc={`${ASSET_DIR}/bg-ranking.webp`}
      backgroundMobile={`${ASSET_DIR}/bg-ranking--mb.webp`}
    >
      <div className="absolute top-0 left-0 h-full w-full">
        {isDesktop ? (
          <>
            <div
              data-element="section-title"
              className="absolute top-20 left-1/2 z-10 -translate-x-1/2"
            >
              <img
                src={`${ASSET_DIR}/title-ranking.webp`}
                className="animate-scale-pulse object-contain"
                alt="Bảng xếp hạng"
              />
            </div>

            <div className="absolute top-252 flex w-full items-center justify-center">
              {/* Khung tranh chứa tab + bảng */}
              <div className="absolute -top-75 left-1/2 isolate flex aspect-1288/678 w-[65%] -translate-x-1/2 flex-col items-center pt-115">
                <img
                  src={`${ASSET_DIR}/frame-ranking.webp`}
                  className="absolute inset-0 -z-10 h-full w-full object-contain"
                  alt=""
                />
                {tabs}
                <RankingTableBlock variant="desktop" entries={entries} statusText={statusText} />
              </div>
            </div>
          </>
        ) : (
          <>
            <div
              data-element="section-title"
              className="absolute top-40 left-1/2 z-10 w-full -translate-x-1/2"
            >
              <img
                src={`${ASSET_DIR}/title-ranking--mb.webp`}
                className="animate-scale-pulse object-contain"
                alt="Bảng xếp hạng"
              />
            </div>

            <div className="absolute top-120 flex w-full flex-col items-center justify-center">
              <div className="relative top-120 right-0 bottom-0 left-0 flex h-full w-[98%] flex-col items-center justify-center">
                {tabs}
                <RankingTableBlock variant="mobile" entries={entries} statusText={statusText} />
              </div>
            </div>
          </>
        )}
      </div>
    </SectionShell>
  );
}
