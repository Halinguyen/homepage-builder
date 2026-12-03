"use client";

import { useState } from "react";

import { SectionTitle } from "@/components/ui/SectionTitle";
import { API_LIMITS } from "@/config/api.config";
import { HOME_SECTIONS } from "@/content/sections";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getSdk } from "@/lib/sdk-client";

import { RankingTableBlock } from "./RankingTableBlock";

/**
 * SECTION/HOME/RankingSection — bảng xếp hạng (bản gốc: `#bang-xep-hang`, `.section5`).
 *
 * Block:
 *   - ranking-tabs : 3 nút "BXH Server" / "BXH Tông Môn" / "BXH Top Cụm"
 *   - ranking-table: bảng 4 cột (RankingTableBlock) của tab đang chọn, nằm trong khung ảnh
 *
 * Dữ liệu: sdk.ranking.getRanking({ mode, scope, limit: 100 }) — cả 3 bảng nạp ngay khi vào trang.
 *   BXH Server   -> mode "user",  scope "all"
 *   BXH Tông Môn -> mode "guild", scope "all"
 *   BXH Top Cụm  -> mode "user",  scope "area"
 */

const ASSET_DIR = "/assets/images/home/ranking";

interface RankingTab {
  key: "server" | "guild" | "area";
  label: string;
  /** Tham số `mode` gửi lên API. */
  mode: "user" | "guild";
  /** Tham số `scope` gửi lên API. */
  scope: "all" | "area";
}

const RANKING_TABS: RankingTab[] = [
  { key: "server", label: "BXH Server", mode: "user", scope: "all" },
  { key: "guild", label: "BXH Tông Môn", mode: "guild", scope: "all" },
  { key: "area", label: "BXH Top Cụm", mode: "user", scope: "area" },
];

/** Nạp một bảng xếp hạng. */
function useRanking(tab: RankingTab) {
  return useAsyncData(`ranking:${tab.key}`, () =>
    getSdk().ranking.getRanking({
      mode: tab.mode,
      scope: tab.scope,
      limit: API_LIMITS.rankingRows,
    }),
  );
}

export function RankingSection() {
  const [activeKey, setActiveKey] = useState<RankingTab["key"]>("server");
  const rankings = {
    server: useRanking(RANKING_TABS[0]),
    guild: useRanking(RANKING_TABS[1]),
    area: useRanking(RANKING_TABS[2]),
  };
  const activeRanking = rankings[activeKey];

  return (
    <section
      id={HOME_SECTIONS.ranking.id}
      data-section="ranking"
      className="relative block overflow-hidden"
    >
      <div>
        <SectionTitle image={`${ASSET_DIR}/title-ranking.png`} text="Bảng xếp hạng" />

        {/* Khung bảng: ảnh nền có viền trang trí, nội dung nằm trong vùng đệm */}
        <div className="mx-auto mt-10 h-976 w-1609 bg-[url(/assets/images/home/ranking/bg-ranking-table.png)] bg-cover bg-center bg-no-repeat px-283 pt-152 pb-30 mb:h-560 mb:w-full mb:bg-size-[113%_100%] mb:px-80 mb:pt-80 mb:pb-60">
          {/* ===== Block: ranking-tabs ===== */}
          <div data-block="ranking-tabs" className="mb-20 flex justify-center">
            {RANKING_TABS.map((tab) => {
              const isActive = tab.key === activeKey;
              return (
                <button
                  key={tab.key}
                  type="button"
                  title={tab.label}
                  aria-pressed={isActive}
                  onClick={() => setActiveKey(tab.key)}
                  className={`fs-29 h-70 w-343 cursor-pointer bg-size-[100%_100%] bg-center bg-no-repeat text-center leading-[calc(var(--spacing)*70)] font-bold text-indigo transition-all duration-300 ease-[ease] hover:bg-[url(/assets/images/common/bg-btn-light-active.png)] hover:[transform:scale(1.05)] mb:fs-16 mb:h-39 mb:w-183 mb:leading-[calc(var(--spacing)*39)] ${
                    isActive
                      ? "bg-[url(/assets/images/common/bg-btn-light-active.png)]"
                      : "bg-[url(/assets/images/common/bg-btn-light.png)]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* ===== Block: ranking-table ===== */}
          <RankingTableBlock
            entries={activeRanking.data}
            isLoading={activeRanking.status === "loading"}
          />
        </div>
      </div>
    </section>
  );
}
