import type { ReactNode } from "react";

import type { NavLinkItem } from "@/content/navigation";
import { HOME_PATH } from "@/lib/urls";

import { SiteLink } from "./SiteLink";

/**
 * UI/NavAnchor — render một mục menu:
 *  - có `linkKey` -> <SiteLink> (URL lấy từ API config)
 *  - còn lại      -> thẻ <a> tới `href` cố định
 * `isNewTab` mở link ở tab mới (kèm rel an toàn).
 */
interface NavAnchorProps {
  item: NavLinkItem;
  className?: string;
  children: ReactNode;
}

export function NavAnchor({ item, className, children }: NavAnchorProps) {
  const newTabProps = item.isNewTab
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

  if (item.linkKey) {
    return (
      <SiteLink
        linkKey={item.linkKey}
        title={item.label}
        className={className}
        {...newTabProps}
      >
        {children}
      </SiteLink>
    );
  }
  return (
    <a href={item.href ?? HOME_PATH} title={item.label} className={className} {...newTabProps}>
      {children}
    </a>
  );
}
