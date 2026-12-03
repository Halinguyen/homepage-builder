"use client";

import { useState } from "react";

import { API_LIMITS, HIDDEN_RANKING_IDS } from "@/config/api.config";
import { SECTION_IDS } from "@/content/sections";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useViewport } from "@/hooks/useViewport";
import { getSdk } from "@/lib/sdk-client";

import { MOBILE_MEDIA, type SectionProps } from "../../section-props";
import { RankingTableBlock } from "./RankingTableBlock";

/**
 * SECTION/HOME/RankingSection — "Bảng Xếp Hạng" (bản gốc: `Rank-page.tsx`, id "rank").
 *
 * Block:
 *   - ranking-tabs  : 2 nút "All Server" / "Đua TOP Cụm"
 *   - ranking-table : bảng 4 cột (RankingTableBlock) của tab đang chọn, cuộn dọc trong khung
 *
 * Dữ liệu: sdk.ranking.getRanking({ mode: "user", scope, limit: 100 })
 *   scope "all"  -> All Server      scope "area" -> Đua TOP Cụm
 * Mỗi tab nạp khi được mở lần đầu. Các ID trong HIDDEN_RANKING_IDS bị ẩn khỏi bảng.
 *
 * Desktop và mobile là HAI bố cục khác nhau (khung, vị trí, cỡ chữ), chọn bằng
 * chiều rộng cửa sổ thật chứ không bằng CSS — giữ đúng cách làm của bản gốc.
 */

const ASSET_DIR = "/assets/images/home/ranking";
/** Loại bảng xếp hạng: theo nhân vật. */
const RANKING_MODE = "user";

interface RankingTab {
  /** Giá trị `scope` gửi lên API. */
  scope: "all" | "area";
  label: string;
}

const RANKING_TABS: RankingTab[] = [
  { scope: "all", label: "All Server" },
  { scope: "area", label: "Đua TOP Cụm" },
];

export function RankingSection({ sectionRef }: SectionProps) {
  const { isDesktop } = useViewport();
  const [activeScope, setActiveScope] = useState<RankingTab["scope"]>("all");

  const { data: ranking } = useAsyncData(`ranking:${activeScope}`, () =>
    getSdk().ranking.getRanking({
      mode: RANKING_MODE,
      scope: activeScope,
      limit: API_LIMITS.rankingRows,
    }),
  );
  const rows = (ranking ?? []).filter(
    (entry) => !HIDDEN_RANKING_IDS.includes(String(entry.id)),
  );

  /** Hàng nút tab; kích thước nút khác nhau giữa hai bố cục. */
  const renderTabs = (buttonClass: string, labelClass: string) =>
    RANKING_TABS.map((tab) => {
      const isActive = tab.scope === activeScope;
      return (
        <button
          key={tab.scope}
          type="button"
          aria-pressed={isActive}
          className={`relative flex flex-col items-center ${buttonClass}`}
          onClick={() => setActiveScope(tab.scope)}
        >
          <img
            className="object-contain w-full h-full absolute left-0 top-0"
            src={`${ASSET_DIR}/${isActive ? "btn-tab-active" : "btn-tab-inactive"}.png`}
            alt=""
          />
          <span className={`relative top-16 ${labelClass}`}>{tab.label}</span>
        </button>
      );
    });

  return (
    <section id={SECTION_IDS.ranking} ref={sectionRef} data-section="ranking">
      <div className="relative h-1489 pc:h-1080 bg-white">
        {/* Ảnh nền */}
        <picture>
          <source media={MOBILE_MEDIA} srcSet={`${ASSET_DIR}/bg-ranking--mb.jpg`} />
          <img className="object-contain" src={`${ASSET_DIR}/bg-ranking.png`} alt="" />
        </picture>

        {/* Tiêu đề section */}
        <div className="absolute pc:top-90 top-200 left-1/2 -translate-x-1/2 pc:w-auto w-full flex items-center justify-center">
          <picture data-element="section-title" className="animate-title-bob">
            <img
              className="object-contain"
              src={`${ASSET_DIR}/title-ranking.png`}
              alt="Bảng xếp hạng"
            />
          </picture>
        </div>

        {isDesktop ? (
          /* ===== Bố cục desktop: khung bảng nằm giữa section ===== */
          <div
            data-block="ranking-board"
            className="absolute top-[calc(50%+120px)] pc:top-[calc(50%+30px)] -translate-y-1/2 left-1/2 -translate-x-1/2"
          >
            <img src={`${ASSET_DIR}/frame-table.png`} alt="" className="w-full" />
            <div className="absolute top-26 left-0 w-full h-full flex flex-col items-center px-32">
              <div data-block="ranking-tabs" className="flex justify-center gap-16 mb-24 relative">
                {renderTabs("w-276 h-74", "fs-30 leading-36")}
              </div>
              <div className="w-full overflow-x-auto">
                <div className="w-full overflow-x-auto scrollbar-ranking h-[90.2%] px-4">
                  <RankingTableBlock rows={rows} variant="desktop" />
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ===== Bố cục mobile: khung bảng lệch trái, bắt đầu từ 25% chiều cao ===== */
          <div data-block="ranking-board" className="absolute top-[25%] left-[5%] ">
            <img
              src={`${ASSET_DIR}/frame-table--mb.png`}
              alt=""
              className="object-contain aspect-[275px/64px]"
            />
            <div className="absolute top-26 left-0 w-full h-full flex flex-col items-center px-8">
              <div
                data-block="ranking-tabs"
                className="flex justify-center gap-8 mb-24 relative w-full"
              >
                {renderTabs("w-[36%] h-66", "fs-24 leading-32")}
              </div>
              <div className="w-[90%] h-[84%] overflow-x-auto">
                <RankingTableBlock rows={rows} variant="mobile" />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
