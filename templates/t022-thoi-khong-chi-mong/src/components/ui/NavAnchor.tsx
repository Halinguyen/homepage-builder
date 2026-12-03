import type { ReactNode } from "react";

import type { NavLinkItem } from "@/content/navigation";
import { buildSectionAnchor, HOME_PATH } from "@/lib/urls";

import { SiteLink } from "./SiteLink";

/**
 * UI/NavAnchor — render một mục menu theo nguồn link của nó:
 *  - `linkKey`    -> <SiteLink> (URL lấy từ API config)
 *  - `sectionKey` -> anchor tới section trang chủ ("#id" nếu đang ở trang chủ,
 *                    "/#id" nếu đang ở trang khác)
 *  - `href`       -> URL cố định
 */
interface NavAnchorProps {
  item: NavLinkItem;
  /** Trang hiện tại có phải trang chủ không (quyết định dạng anchor). */
  isHomePage: boolean;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}

export function NavAnchor({
  item,
  isHomePage,
  className,
  onClick,
  children,
}: NavAnchorProps) {
  const externalProps = item.isExternal
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

  if (item.linkKey) {
    return (
      <SiteLink
        linkKey={item.linkKey}
        title={item.label}
        className={className}
        onClick={onClick}
        {...externalProps}
      >
        {children}
      </SiteLink>
    );
  }

  const href = item.sectionKey
    ? buildSectionAnchor(item.sectionKey, isHomePage ? "" : HOME_PATH)
    : (item.href ?? HOME_PATH);

  return (
    <a
      href={href}
      title={item.label}
      className={className}
      onClick={onClick}
      {...externalProps}
    >
      {children}
    </a>
  );
}
