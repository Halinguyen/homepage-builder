"use client";

import { useState } from "react";

import { FooterNav } from "@/components/layout/FooterNav";
import { SectionShell } from "@/components/ui/SectionShell";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { HOME_SECTIONS } from "@/content/sections";
import { useAsyncData } from "@/hooks/useAsyncData";
import { getSdk } from "@/lib/sdk-client";

import { RankingTableBlock } from "./RankingTableBlock";

/**
 * SECTION/HOME/RankingSection — "Bảng xếp hạng" (bản gốc: `#page5`).
 *
 * Block:
 *   - ranking-tabs : 3 nút ảnh "BXH Server" / "BXH Bang Hội" / "BXH TOP Cụm"
 *   - ranking-table: bảng 4 cột (RankingTableBlock) của tab đang chọn
 *   - footer-nav   : thanh điều hướng đỏ ở đáy section, chỉ desktop
 *
 * Dữ liệu: sdk.ranking.getRanking({ mode, scope }), cả 3 bảng nạp ngay khi vào trang
 *   server : mode "user"  + scope "all"
 *   guild  : mode "guild" + scope "all"
 *   cluster: mode "user"  + scope "area"
 * Section có chiều cao cố định theo thiết kế (không theo ảnh nền).
 */

const ASSET_DIR = "/assets/images/home/ranking";

interface RankingTab {
  key: "server" | "guild" | "cluster";
  label: string;
  /** Tham số gửi lên API. */
  mode: "user" | "guild";
  scope: "all" | "area";
  /** Tiêu đề cột tên. */
  nameHeader: string;
  /** Ảnh nút tab. */
  image: string;
}

const RANKING_TABS: RankingTab[] = [
  {
    key: "server",
    label: "BXH Server",
    mode: "user",
    scope: "all",
    nameHeader: "Tên nhân vật",
    image: `${ASSET_DIR}/btn-tab-server.png`,
  },
  {
    key: "guild",
    label: "BXH Bang Hội",
    mode: "guild",
    scope: "all",
    nameHeader: "Tên bang hội",
    image: `${ASSET_DIR}/btn-tab-guild.png`,
  },
  {
    key: "cluster",
    label: "BXH TOP Cụm",
    mode: "user",
    scope: "area",
    nameHeader: "Tên nhân vật",
    image: `${ASSET_DIR}/btn-tab-cluster.png`,
  },
];

/** Nạp một bảng xếp hạng theo cấu hình tab. */
function useRanking(tab: RankingTab) {
  return useAsyncData(`ranking:${tab.key}`, () =>
    getSdk().ranking.getRanking({ mode: tab.mode, scope: tab.scope }),
  );
}

export function RankingSection() {
  const [activeKey, setActiveKey] = useState<RankingTab["key"]>("server");
  const rankings = {
    server: useRanking(RANKING_TABS[0]),
    guild: useRanking(RANKING_TABS[1]),
    cluster: useRanking(RANKING_TABS[2]),
  };
  const activeTab = RANKING_TABS.find((tab) => tab.key === activeKey) ?? RANKING_TABS[0];
  const activeRanking = rankings[activeTab.key];

  return (
    <SectionShell
      name="ranking"
      id={HOME_SECTIONS.ranking.id}
      backgroundPc={`${ASSET_DIR}/bg-ranking.webp`}
      backgroundMobile={`${ASSET_DIR}/bg-ranking--mb.webp`}
      className="h-1180 mb:h-1040"
      outerSlot={<FooterNav />}
    >
      <SectionTitle image={`${ASSET_DIR}/title-ranking.png`} text="Bảng xếp hạng" />

      <div className="relative z-2 mx-auto mt-170 w-1100 mb:mt-190 mb:w-786">
        {/* ===== Block: ranking-tabs ===== */}
        <div
          data-block="ranking-tabs"
          className="mb-20 flex justify-center gap-20 mb:mb-10"
        >
          {RANKING_TABS.map((tab) => {
            const isActive = tab.key === activeKey;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveKey(tab.key)}
                style={{ backgroundImage: `url(${tab.image})` }}
                className={`h-61 w-286 cursor-pointer bg-transparent bg-size-[100%_100%] bg-center bg-no-repeat p-0 text-[0px] text-transparent transition-all duration-300 hover:scale-105 hover:brightness-100 hover:grayscale-0 mb:h-44 mb:w-203 ${
                  isActive ? "scale-105 brightness-100 grayscale-0" : "brightness-80 grayscale"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ===== Block: ranking-board > ranking-table (key đổi theo tab để chạy lại hiệu ứng) ===== */}
        <div data-block="ranking-board" className="mx-auto w-full">
          <RankingTableBlock
            key={activeTab.key}
            nameHeader={activeTab.nameHeader}
            entries={activeRanking.data}
            isLoading={activeRanking.status === "loading"}
          />
        </div>
      </div>
    </SectionShell>
  );
}
