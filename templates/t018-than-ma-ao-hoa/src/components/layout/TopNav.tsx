"use client";

import { type ReactNode } from "react";
import { BsFillGiftFill } from "react-icons/bs";
import { FaFacebookSquare } from "react-icons/fa";
import { MdGroups, MdHome, MdSupportAgent } from "react-icons/md";

import { SiteLink } from "@/components/ui/SiteLink";
import { type NavIconName, TOP_NAV_ITEMS } from "@/content/navigation";
import { useGoHome } from "@/hooks/useGoHome";

/**
 * LAYOUT/TopNav — thanh menu ngang trắng 5 mục có icon, dính trên cùng
 * (bản gốc: phần `<nav>` của `SlideBarTop`). Hiện ở mọi kích thước màn hình.
 * Nằm NGOÀI sân khấu được scale nên mọi số đo là px thật của màn hình.
 *
 * Block: top-nav.
 * Mục "Trang chủ": ở trang con thì về "/", ở trang chủ thì cuộn về đầu trang (useGoHome).
 * Header mobile và menu trượt ở `MobileNavigation`; hai thành phần được ghép trong RootLayout.
 */

/** Icon của từng mục menu (kích thước giữ theo bản gốc). */
const NAV_ICONS: Record<NavIconName, ReactNode> = {
  home: <MdHome size={23} />,
  facebook: <FaFacebookSquare size={18} />,
  community: <MdGroups size={25} />,
  gift: <BsFillGiftFill size={17} />,
  support: <MdSupportAgent size={20} />,
};

const NAV_LINK_CLASS =
  "text-inherit flex items-center pc:gap-4 hover:opacity-80 flex-nowrap pc:scale-100 scale-[.8]";

export function TopNav() {
  const goHome = useGoHome();

  return (
    <nav
      data-block="top-nav"
      className="max-w-769 px-12 pc:px-40 pc:max-w-1000 mx-auto bg-white"
    >
      <ul className="flex justify-between items-center h-40 font-medium bg-white">
        {TOP_NAV_ITEMS.map((item) => (
          <li key={item.label} className="fs-12 leading-16 pc:fs-20 pc:leading-28 flex items-center">
            {item.linkKey ? (
              <SiteLink
                linkKey={item.linkKey}
                target={item.target}
                rel={item.target === "_blank" ? "noopener noreferrer" : undefined}
                className={NAV_LINK_CLASS}
              >
                {NAV_ICONS[item.icon]}
                <span className="text-nowrap">{item.label}</span>
              </SiteLink>
            ) : (
              <button type="button" onClick={goHome} className={NAV_LINK_CLASS}>
                {NAV_ICONS[item.icon]}
                <span className="text-nowrap">{item.label}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
