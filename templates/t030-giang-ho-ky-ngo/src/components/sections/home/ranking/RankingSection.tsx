"use client";

import { useState } from "react";

import { SectionShell } from "@/components/ui/SectionShell";
import { FooterNav } from "@/components/layout/FooterNav";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { API_LIMITS } from "@/config/api.config";
import { HOME_SECTIONS } from "@/content/sections";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getSdk } from "@/lib/sdk-client";

import { RankingTableBlock } from "./RankingTableBlock";

/**
 * SECTION/HOME/RankingSection — "Xếp Hạng Giang Hồ" (bản gốc: `#page5`).
 *
 * Block:
 *   - ranking-tabs : 2 nút ảnh "BXH Server" / "BXH TOP Cụm"
 *   - ranking-table: bảng 4 cột (RankingTableBlock) của tab đang chọn
 *   - footer-nav   : thanh điều hướng đỏ ở đáy section, chỉ desktop (layout/FooterNav)
 *
 * Dữ liệu: sdk.ranking.getRanking({ mode: "user", scope, limit: 100 })
 *   scope "all"  -> BXH Server (toàn server)
 *   scope "area" -> BXH TOP Cụm
 * Cả 2 bảng nạp ngay khi vào trang.
 */

const ASSET_DIR = "/assets/images/home/ranking";

interface RankingTab {
  /** Giá trị `scope` gửi lên API. */
  scope: "all" | "area";
  label: string;
  /** Ảnh nút tab. */
  image: string;
}

const RANKING_TABS: RankingTab[] = [
  { scope: "all", label: "BXH Server", image: `${ASSET_DIR}/btn-tab-server.png` },
  { scope: "area", label: "BXH TOP Cụm", image: `${ASSET_DIR}/btn-tab-cluster.png` },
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
      hasLeaves
      outerSlot={<FooterNav />}
    >
      <SectionTitle image={`${ASSET_DIR}/title-ranking.png`} text="Xếp hạng giang hồ" />

      <div className="relative z-2 mx-auto mt-195 w-1100 mb:mt-240 mb:w-950">
        {/* ===== Block: ranking-tabs ===== */}
        <div data-block="ranking-tabs" className="mb-40 flex justify-center gap-40">
          {RANKING_TABS.map((tab) => {
            const isActive = tab.scope === activeScope;
            return (
              <button
                key={tab.scope}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveScope(tab.scope)}
                style={{ backgroundImage: `url(${tab.image})` }}
                className={`h-76 w-256 cursor-pointer bg-transparent bg-size-[100%_100%] bg-center bg-no-repeat p-0 text-[0px] text-transparent transition-all duration-300 hover:scale-105 hover:brightness-100 hover:grayscale-0 ${
                  isActive ? "scale-105 brightness-100 grayscale-0" : "brightness-80 grayscale"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ===== Block: ranking-table (key đổi theo tab để chạy lại hiệu ứng) ===== */}
        <div className="mx-auto w-full">
          <RankingTableBlock
            key={activeScope}
            entries={activeRanking.data}
            isLoading={activeRanking.status === "loading"}
          />
        </div>
      </div>
    </SectionShell>
  );
}
