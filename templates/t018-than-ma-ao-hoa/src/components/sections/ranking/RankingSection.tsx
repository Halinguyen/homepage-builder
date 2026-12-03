"use client";

import { useEffect, useRef, useState } from "react";

import { SITE } from "@/config/site.config";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useViewport } from "@/hooks/useViewport";
import { formatNumber } from "@/lib/format";
import { getSdk } from "@/lib/sdk-client";
import type { RankingEntry, RankingScope } from "@/lib/vtvlive-sdk/index";

/**
 * SECTION/RANKING/RankingSection — bảng xếp hạng lực chiến (bản gốc: `app/rank/page.tsx`).
 * Route: /bang-xep-hang
 *
 * Ảnh nền quyết định chiều cao section; phủ lên trên là:
 *   - section-title: ảnh chữ tiêu đề (element)
 *   - ranking-board: khung ảnh chứa
 *       - ranking-tabs : 3 nút ảnh (tab chưa chọn bị làm xám)
 *       - ranking-table: bảng Hạng | Tên nhân vật | Server | Lực chiến, cuộn dọc;
 *                        hạng 1-3 hiển thị huy hiệu
 *
 * Dữ liệu: sdk.ranking.getRanking({ mode: "user", scope }) với scope lần lượt "all" | "area" | "hero".
 * Mỗi tab chỉ nạp khi được mở lần đầu, sau đó dùng lại kết quả.
 * Sau khi vào trang tự cuộn tới bảng (mobile: nhảy theo anchor, desktop: cuộn mượt).
 */

const ASSET_DIR = "/assets/images/ranking";
const SECTION_ID = "section-ranking";
/** Loại bảng xếp hạng gửi lên API. */
const RANK_MODE = "user";
/** Thứ tự tab = thứ tự ảnh nút btn-tab-1..3.png. */
const RANK_SCOPES: RankingScope[] = ["all", "area", "hero"];
/** Số hạng đầu được hiển thị bằng huy hiệu. */
const BADGE_RANK_COUNT = 3;
const AUTO_SCROLL_DELAY_MS = 100;

/** Nạp một bảng xếp hạng; chỉ nạp khi `isEnabled`. */
function useRanking(scope: RankingScope, isEnabled: boolean): RankingEntry[] {
  const { data } = useAsyncData(isEnabled ? `ranking:${scope}` : null, () =>
    getSdk().ranking.getRanking({ mode: RANK_MODE, scope }),
  );
  return data ?? [];
}

/** Ảnh có bản riêng cho mobile và desktop. */
function ResponsiveImage({ name, alt }: { name: string; alt: string }) {
  return (
    <picture>
      <source media="(max-width: 768px)" srcSet={`${ASSET_DIR}/${name}--mb.png`} />
      <source media="(min-width: 769px)" srcSet={`${ASSET_DIR}/${name}.png`} />
      <img src={`${ASSET_DIR}/${name}.png`} className="object-contain" alt={alt} />
    </picture>
  );
}

export function RankingSection() {
  const { width, isDesktop } = useViewport();
  const isViewportKnown = width > 0;
  const [activeScope, setActiveScope] = useState<RankingScope>("all");
  const [openedScopes, setOpenedScopes] = useState<RankingScope[]>(["all"]);
  const jumpLinkRef = useRef<HTMLAnchorElement | null>(null);

  const rankings: Record<RankingScope, RankingEntry[]> = {
    all: useRanking("all", openedScopes.includes("all")),
    area: useRanking("area", openedScopes.includes("area")),
    hero: useRanking("hero", openedScopes.includes("hero")),
  };
  const rows = rankings[activeScope];

  useEffect(() => {
    if (!isViewportKnown) return;
    const timeoutId = window.setTimeout(() => {
      if (!isDesktop) {
        jumpLinkRef.current?.click();
        return;
      }
      document
        .getElementById(SECTION_ID)
        ?.scrollIntoView({ behavior: "smooth", inline: "center", block: "start" });
    }, AUTO_SCROLL_DELAY_MS);
    return () => window.clearTimeout(timeoutId);
  }, [isViewportKnown, isDesktop]);

  const handleSelectScope = (scope: RankingScope) => {
    setActiveScope(scope);
    setOpenedScopes((current) =>
      current.includes(scope) ? current : [...current, scope],
    );
  };

  return (
    <>
      {/* Link ẩn dùng để nhảy tới bảng trên mobile */}
      <a ref={jumpLinkRef} href={`#${SECTION_ID}`} className="text-black" />

      <section id={SECTION_ID} data-section="ranking" className="relative">
        <ResponsiveImage name="bg-ranking" alt={SITE.name} />

        <div className="absolute top-44 z-10 left-0 flex flex-col items-center w-full">
          {/* ===== Element: section-title ===== */}
          <div data-element="section-title" className="absolute top-12 z-10">
            <ResponsiveImage name="title-ranking" alt="Bảng xếp hạng" />
          </div>

          {/* ===== Block: ranking-board ===== */}
          <div data-block="ranking-board" className="relative">
            <ResponsiveImage name="frame-ranking" alt="" />

            <div className="absolute top-112 text-black w-[calc(100%_-_135px)] left-70 h-[calc(100%_-_184px)] pc:h-[calc(100%_-_186px)] pc:left-69 overflow-auto">
              {/* ===== Block: ranking-tabs ===== */}
              <div data-block="ranking-tabs" className="flex justify-center items-center py-16">
                {RANK_SCOPES.map((scope, index) => (
                  <button
                    key={scope}
                    type="button"
                    aria-pressed={scope === activeScope}
                    onClick={() => handleSelectScope(scope)}
                  >
                    <img
                      className={`object-contain aspect-[334/72] ${scope === activeScope ? "" : "grayscale"}`}
                      width={334}
                      height={72}
                      src={`${ASSET_DIR}/btn-tab-${index + 1}.png`}
                      alt={`Bảng xếp hạng ${index + 1}`}
                    />
                  </button>
                ))}
              </div>

              {/* ===== Block: ranking-table ===== */}
              <table data-block="ranking-table" className="w-full h-full [&_th]:p-px [&_td]:p-px">
                <thead>
                  <tr className="*:fs-24 *:leading-32 *:font-medium uppercase text-white bg-[#f1b895] h-79 *:border-r">
                    <th>Hạng</th>
                    <th colSpan={2}>Tên Nhân vật</th>
                    <th>Server</th>
                    <th>Lực Chiến</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((entry, index) => (
                    <tr
                      key={index}
                      className="*:text-center *:fs-24 *:leading-32 odd:bg-[#f6f6f6] even:bg-[#fff1f1] *:font-normal h-70 min-h-70"
                    >
                      <th className="relative">
                        {index < BADGE_RANK_COUNT ? (
                          <img
                            className="absolute top-0 left-1/2 -translate-x-1/2 object-contain aspect-[62/64]"
                            width={62}
                            height={64}
                            src={`${ASSET_DIR}/icon-top-${index + 1}.png`}
                            alt={`Top ${index + 1}`}
                          />
                        ) : (
                          index + 1
                        )}
                      </th>
                      <td colSpan={2} data-api-source="ranking">{entry.name}</td>
                      <td data-api-source="ranking">{entry.server}</td>
                      <td data-api-source="ranking">{formatNumber(entry.power)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
