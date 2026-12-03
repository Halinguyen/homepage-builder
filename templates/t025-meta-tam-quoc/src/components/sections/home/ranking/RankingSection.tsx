"use client";

import { useState } from "react";

import { SectionShell } from "@/components/ui/SectionShell";
import { NBSP, SectionTitle } from "@/components/ui/SectionTitle";
import { API_LIMITS } from "@/config/api.config";
import { HOME_SECTIONS } from "@/content/sections";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getSdk } from "@/lib/sdk-client";

import { RankingTableBlock } from "./RankingTableBlock";

/**
 * SECTION/HOME/RankingSection — "Xếp Hạng MêTa" (bản gốc: `#bang-xep-hang`, `.section-5`).
 *
 * Block:
 *   - ranking-tabs : 2 nút chữ trên nền ảnh "BXH Server" / "BXH Top Cụm"
 *   - ranking-table: bảng 4 cột (RankingTableBlock) của tab đang chọn
 *
 * Dữ liệu: sdk.ranking.getRanking({ mode: "user", scope, limit: 100 })
 *   scope "all"  -> BXH Server (toàn server)
 *   scope "area" -> BXH Top Cụm
 * Cả 2 bảng nạp ngay khi vào trang. (Bản gốc còn nạp BXH Bang Hội nhưng không hiển thị.)
 */

const ASSET_DIR = "/assets/images/home/ranking";

interface RankingTab {
  /** Giá trị `scope` gửi lên API. */
  scope: "all" | "area";
  label: string;
}

const RANKING_TABS: RankingTab[] = [
  { scope: "all", label: "BXH Server" },
  { scope: "area", label: "BXH Top Cụm" },
];

/** Loại bảng xếp hạng: theo nhân vật. */
const RANKING_MODE = "user";

/** Nạp một bảng xếp hạng theo scope. */
function useRanking(scope: RankingTab["scope"]) {
  return useAsyncData(`ranking:${scope}`, () =>
    getSdk().ranking.getRanking({
      mode: RANKING_MODE,
      scope,
      limit: API_LIMITS.rankingRows,
    }),
  );
}

export function RankingSection() {
  const [activeScope, setActiveScope] = useState<RankingTab["scope"]>("all");
  const rankings = { all: useRanking("all"), area: useRanking("area") };
  const activeRanking = rankings[activeScope];

  return (
    <SectionShell
      name="ranking"
      id={HOME_SECTIONS.ranking.id}
      backgroundPc={`${ASSET_DIR}/bg-ranking.jpg`}
      backgroundMobile={`${ASSET_DIR}/bg-ranking--mb.jpg`}
      className="mb:-mt-[1px]"
      innerClassName="mb:px-20 mb:pt-20"
    >
      <SectionTitle>
        {NBSP}
        <i>X</i>
        {`ếp${NBSP}`}
        <i>H</i>
        {`ạng${NBSP}`}
        <i>M</i>ê<i>T</i>
        {`a ${NBSP}`}
      </SectionTitle>

      <div className="mt-90 ml-457 h-900 w-1000 mb:mx-auto mb:mt-130 mb:h-660 mb:w-full">
        {/* ===== Block: ranking-tabs ===== */}
        <div data-block="ranking-tabs" className="flex justify-center">
          {RANKING_TABS.map((tab) => {
            const isActive = tab.scope === activeScope;
            return (
              <button
                key={tab.scope}
                type="button"
                title={tab.label}
                aria-pressed={isActive}
                onClick={() => setActiveScope(tab.scope)}
                style={{ backgroundImage: `url(${ASSET_DIR}/bg-tab.png)` }}
                // Cao 6.1875vw: giá trị gốc không tròn px thiết kế nên giữ dạng vw
                className={`fs-40 h-[6.1875vw] w-284 cursor-pointer bg-size-[100%_100%] bg-center bg-no-repeat text-center leading-[6.1875vw] font-league font-bold tracking-[--spacing(3)] text-[#704504] transition-all duration-300 ease-[ease] text-shadow-[-1px_1px_0_#ffe7a0,1px_-1px_0px_#ffe7a0] hover:scale-105 hover:grayscale-0 mb:fs-35 mb:-mx-15 mb:h-125 mb:w-271 mb:lh-125 ${
                  isActive ? "grayscale-0" : "grayscale"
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
    </SectionShell>
  );
}
